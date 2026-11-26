package cl.petsduoc;

import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.Locale;
import java.util.UUID;

@Service
class Auth {
    static final String COOKIE = "pets_session";
    private static final Duration TTL = Duration.ofHours(8);
    private final JdbcTemplate db;
    private final BCryptPasswordEncoder passwords;
    private final SecretKey key;
    private final boolean secure;
    private final String dummyHash;
    private final boolean demo;

    record User(String id, String name, String email, String role) {}
    record Account(User user, String hash) {}
    record Session(String id, User user) {}

    Auth(JdbcTemplate db, BCryptPasswordEncoder passwords, @Value("${pets.jwt-secret}") String secret,
         @Value("${pets.demo}") boolean demo, @Value("${pets.origin}") String origin) {
        this.db = db;
        this.passwords = passwords;
        this.demo = demo;
        if (secret.isBlank() && !demo) throw new IllegalStateException("Configura JWT_SECRET en Base64 (mínimo 32 bytes).");
        this.key = secret.isBlank() ? Jwts.SIG.HS256.key().build() : Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
        this.secure = origin.startsWith("https://");
        this.dummyHash = passwords.encode(UUID.randomUUID().toString());
    }

    User login(String email, String password, HttpServletResponse response) {
        Account account = db.query("""
            SELECT id,name,email,role,password_hash FROM users WHERE email=?
            """, (rs, n) -> new Account(new User(rs.getString("id"), rs.getString("name"),
                rs.getString("email"), rs.getString("role")), rs.getString("password_hash")),
                email.strip().toLowerCase(Locale.ROOT)).stream().findFirst().orElse(null);
        if (password.getBytes(StandardCharsets.UTF_8).length > 72
                || !passwords.matches(password, account == null ? dummyHash : account.hash())
                || account == null || (!demo && account.user().id().startsWith("demo-"))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Correo o contraseña incorrectos.");
        }
        var user = account.user();
        var now = Instant.now();
        var expires = now.plus(TTL);
        String id = UUID.randomUUID().toString();
        String token = Jwts.builder().issuer("pets").subject(user.id()).id(id)
            .claim("role", user.role()).issuedAt(Date.from(now)).expiration(Date.from(expires))
            .signWith(key).compact();
        db.update("DELETE FROM sessions WHERE expires<=?", now.toEpochMilli());
        db.update("INSERT INTO sessions VALUES (?,?,?)", id, user.id(), expires.toEpochMilli());
        cookie(response, token, TTL);
        return user;
    }

    Session session(HttpServletRequest request) {
        if (request.getCookies() == null) return null;
        for (Cookie cookie : request.getCookies()) {
            if (!COOKIE.equals(cookie.getName())) continue;
            try {
                var claims = Jwts.parser().verifyWith(key).requireIssuer("pets").build()
                    .parseSignedClaims(cookie.getValue()).getPayload();
                return db.query("""
                    SELECT u.id,u.name,u.email,u.role FROM sessions s JOIN users u ON u.id=s.user_id
                    WHERE s.id=? AND u.id=? AND u.role=? AND s.expires>?
                    """, (rs, n) -> new Session(claims.getId(), new User(rs.getString("id"),
                        rs.getString("name"), rs.getString("email"), rs.getString("role"))),
                    claims.getId(), claims.getSubject(), claims.get("role", String.class),
                    Instant.now().toEpochMilli()).stream().findFirst()
                    .filter(session -> demo || !session.user().id().startsWith("demo-")).orElse(null);
            } catch (JwtException | IllegalArgumentException ex) {
                return null;
            }
        }
        return null;
    }

    User requireUser(HttpServletRequest request) {
        var session = session(request);
        if (session == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Inicia sesión para continuar.");
        return session.user();
    }

    void requireAdmin(HttpServletRequest request) {
        if (!requireUser(request).role().equals("admin")) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Se requiere el rol administrador.");
        }
    }

    void logout(HttpServletRequest request, HttpServletResponse response) {
        var session = session(request);
        if (session != null) db.update("DELETE FROM sessions WHERE id=?", session.id());
        cookie(response, "", Duration.ZERO);
    }

    private void cookie(HttpServletResponse response, String value, Duration duration) {
        response.addHeader("Set-Cookie", ResponseCookie.from(COOKIE, value).httpOnly(true)
            .secure(secure).sameSite("Lax").path("/").maxAge(duration).build().toString());
    }
}
