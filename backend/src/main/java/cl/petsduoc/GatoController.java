package cl.petsduoc;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.DataClassRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.sql.Statement;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/gatos")
public class GatoController {
    private static final Set<String> FOTOS_CATALOGO = Set.of(
        "img/luna.jfif", "img/simon.jfif", "img/mila.jfif", "img/tomas.jpeg", "img/nube.jfif"
    );
    private final JdbcTemplate db;

    private final Auth auth;

    public GatoController(JdbcTemplate db, Auth auth) {
        this.db = db;
        this.auth = auth;
    }

    @GetMapping
    @Operation(summary = "Listar los gatos del catálogo de adopción")
    public List<Gato> listar() {
        return db.query("""
            SELECT id, nombre, descripcion, edad, sexo, imagen
            FROM gatos
            ORDER BY id
            """, new DataClassRowMapper<>(Gato.class));
    }

    @PostMapping(consumes = "application/json")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Crear una ficha de adopción",
        responses = @ApiResponse(responseCode = "400", description = "Los datos de la ficha no son válidos"))
    public Gato crear(@RequestBody DatosGato datos, HttpServletRequest request) {
        auth.requireAdmin(request);
        var ficha = validar(datos);
        var clave = new GeneratedKeyHolder();
        db.update(conexion -> {
            var consulta = conexion.prepareStatement("""
                INSERT INTO gatos (nombre, descripcion, edad, sexo, imagen)
                VALUES (?, ?, ?, ?, ?)
                """, Statement.RETURN_GENERATED_KEYS);
            consulta.setString(1, ficha.nombre());
            consulta.setString(2, ficha.descripcion());
            consulta.setString(3, ficha.edad());
            consulta.setString(4, ficha.sexo());
            consulta.setString(5, ficha.imagen());
            return consulta;
        }, clave);
        return new Gato(clave.getKey().intValue(), ficha.nombre(), ficha.descripcion(), ficha.edad(),
            ficha.sexo(), ficha.imagen());
    }

    @PutMapping(value = "/{id}", consumes = "application/json")
    @Operation(summary = "Actualizar una ficha de adopción",
        responses = {
            @ApiResponse(responseCode = "400", description = "Los datos de la ficha no son válidos"),
            @ApiResponse(responseCode = "404", description = "No existe una ficha con ese identificador")
        })
    public Gato actualizar(@PathVariable int id, @RequestBody DatosGato datos, HttpServletRequest request) {
        auth.requireAdmin(request);
        var ficha = validar(datos);
        int actualizadas = db.update("""
            UPDATE gatos
            SET nombre = ?, descripcion = ?, edad = ?, sexo = ?, imagen = ?
            WHERE id = ?
            """, ficha.nombre(), ficha.descripcion(), ficha.edad(), ficha.sexo(), ficha.imagen(), id);
        if (actualizadas == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No se encontró la ficha.");
        }
        return new Gato(id, ficha.nombre(), ficha.descripcion(), ficha.edad(), ficha.sexo(), ficha.imagen());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Eliminar una ficha de adopción",
        responses = @ApiResponse(responseCode = "404", description = "No existe una ficha con ese identificador"))
    public void eliminar(@PathVariable int id, HttpServletRequest request) {
        auth.requireAdmin(request);
        if (db.update("DELETE FROM gatos WHERE id = ?", id) == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No se encontró la ficha.");
        }
    }

    private static DatosGato validar(DatosGato datos) {
        String nombre = campo(datos.nombre(), "nombre", 80);
        String descripcion = campo(datos.descripcion(), "descripción", 1000);
        String edad = campo(datos.edad(), "edad", 40);
        String sexo = campo(datos.sexo(), "sexo", 10);
        String imagen = campo(datos.imagen(), "imagen", 255);
        if (!sexo.equals("Hembra") && !sexo.equals("Macho")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El sexo debe ser Hembra o Macho.");
        }
        if (!FOTOS_CATALOGO.contains(imagen)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selecciona una fotografía del catálogo.");
        }

        return new DatosGato(nombre, descripcion, edad, sexo, imagen);
    }

    private static String campo(String valor, String campo, int maximo) {
        if (valor == null || valor.isBlank() || valor.strip().length() > maximo) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Ingresa " + campo + " con un máximo de " + maximo + " caracteres.");
        }
        return valor.strip();
    }
}
