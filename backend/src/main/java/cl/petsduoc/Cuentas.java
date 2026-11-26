package cl.petsduoc;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.support.TransactionTemplate;

@Configuration
class Cuentas {
    @Bean
    BCryptPasswordEncoder passwords() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    ApplicationRunner cuentasDemo(JdbcTemplate db, BCryptPasswordEncoder passwords, TransactionTemplate tx,
                                  @Value("${pets.demo}") boolean demo,
                                  @Value("${PETS_ADMIN_PASSWORD:}") String adminPassword,
                                  @Value("${PETS_DEMO_ADMIN_PASSWORD:}") String demoAdminPassword,
                                  @Value("${PETS_DEMO_ADOPTER_PASSWORD:}") String demoAdopterPassword) {
        return args -> {
            if (!adminPassword.isBlank()) {
                crear(db, passwords, "admin", "Administración", "equipo@petsduoc.test", "admin", adminPassword);
            }
            if (demo) {
                if (demoAdminPassword.isBlank() || demoAdopterPassword.isBlank()) {
                    throw new IllegalStateException("Configura PETS_DEMO_ADMIN_PASSWORD y PETS_DEMO_ADOPTER_PASSWORD.");
                }
                tx.executeWithoutResult(status -> {
                    String correo = "admin@duoc.cl";
                    String clave = demoAdminPassword;
                    if (!db.queryForList("SELECT id FROM users WHERE id='demo-admin' AND email='admin@petsduoc.test'").isEmpty()) {
                        int actualizadas = db.update("""
                            UPDATE users SET email=?, password_hash=?
                            WHERE id='demo-admin' AND email='admin@petsduoc.test'
                            """, correo, passwords.encode(clave));
                        if (actualizadas > 0) db.update("DELETE FROM sessions WHERE user_id='demo-admin'");
                    }
                    crear(db, passwords, "demo-admin", "Administración", correo, "admin", clave);
                });
                crear(db, passwords, "demo-adopter", "Adoptante", "adoptante@petsduoc.test", "adopter", demoAdopterPassword);
            }
        };
    }

    private void crear(JdbcTemplate db, BCryptPasswordEncoder passwords, String id, String name,
                       String email, String role, String password) {
        if (db.queryForList("SELECT id FROM users WHERE id=?", id).isEmpty()) {
            db.update("INSERT INTO users (id,name,email,role,password_hash) VALUES (?,?,?,?,?)",
                id, name, email, role, passwords.encode(password));
        }
    }
}
