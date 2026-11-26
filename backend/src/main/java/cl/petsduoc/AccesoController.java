package cl.petsduoc;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Sesión")
public class AccesoController {
    private final Auth auth;

    public AccesoController(Auth auth) {
        this.auth = auth;
    }

    record Credenciales(
        @Schema(example = "admin@duoc.cl") String correo,
        @Schema(format = "password", accessMode = Schema.AccessMode.WRITE_ONLY) String clave
    ) {}

    @PostMapping(value = "/login", consumes = "application/json")
    @Operation(summary = "Iniciar sesión y recibir el JWT en una cookie")
    public Auth.User login(@RequestBody Credenciales datos, HttpServletResponse response) {
        if (datos.correo() == null || datos.correo().isBlank() || datos.correo().length() > 254
                || datos.clave() == null || datos.clave().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ingresa el correo y la contraseña.");
        }
        return auth.login(datos.correo(), datos.clave(), response);
    }

    @GetMapping("/me")
    @Operation(summary = "Consultar la sesión actual")
    public Auth.User sesion(HttpServletRequest request) {
        return auth.requireUser(request);
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Cerrar la sesión actual")
    public void logout(HttpServletRequest request, HttpServletResponse response) {
        auth.logout(request, response);
    }
}
