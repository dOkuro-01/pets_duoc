package cl.petsduoc;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;


import java.util.Set;

@RestController
@RequestMapping("/api/solicitudes")
@Tag(name = "Solicitudes de contacto")
public class SolicitudController {
    private final JdbcTemplate db;

    public SolicitudController(JdbcTemplate db) {
        this.db = db;
    }

    public record Solicitud(String nombre, String telefono, String correo, String vivienda) {}
    public record Comprobante(int id) {}

    @PostMapping(consumes = "application/json")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Guardar una solicitud de contacto y devolver su número")
    public Comprobante crear(@RequestBody Solicitud solicitud) {
        String nombre = campo(solicitud.nombre(), "nombre", 80);
        String telefono = campo(solicitud.telefono(), "teléfono", 25);
        String correo = campo(solicitud.correo(), "correo", 254);
        String vivienda = campo(solicitud.vivienda(), "tipo de vivienda", 20);
        if (!correo.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+")) throw invalido("Ingresa un correo válido.");
        if (!telefono.matches("\\+?[0-9 ()-]+") || telefono.chars().filter(Character::isDigit).count() < 7) {
            throw invalido("Ingresa un teléfono válido con al menos 7 dígitos.");
        }
        if (!Set.of("casa", "departamento", "otro").contains(vivienda)) {
            throw invalido("Selecciona un tipo de vivienda válido.");
        }

        var clave = new GeneratedKeyHolder();
        db.update(conexion -> {
            var consulta = conexion.prepareStatement("""
                INSERT INTO solicitudes_contacto (nombre, telefono, correo, vivienda)
                VALUES (?, ?, ?, ?)
                """, new String[]{"ID"});
            consulta.setString(1, nombre);
            consulta.setString(2, telefono);
            consulta.setString(3, correo);
            consulta.setString(4, vivienda);
            return consulta;
        }, clave);
        return new Comprobante(clave.getKey().intValue());
    }

    @ExceptionHandler(ResponseStatusException.class)
    ProblemDetail errorDeValidacion(ResponseStatusException error) {
        return ProblemDetail.forStatusAndDetail(error.getStatusCode(), error.getReason());
    }

    private static String campo(String valor, String etiqueta, int maximo) {
        if (valor == null || valor.isBlank() || valor.strip().length() > maximo) {
            throw invalido("Ingresa " + etiqueta + " con un máximo de " + maximo + " caracteres.");
        }
        return valor.strip();
    }

    private static ResponseStatusException invalido(String detalle) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, detalle);
    }
}
