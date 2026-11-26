package cl.petsduoc;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.util.Set;

@Component
class ApiGuard extends OncePerRequestFilter {
    private final String origin;

    ApiGuard(@Value("${pets.origin}") String origin) {
        this.origin = origin;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getRequestURI().startsWith("/api/");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws IOException, ServletException {
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("X-Content-Type-Options", "nosniff");
        if (!Set.of("GET", "HEAD", "OPTIONS").contains(req.getMethod())) {
            String supplied = req.getHeader("Origin");
            String backendOrigin = req.getScheme() + "://" + req.getServerName() + ":" + req.getServerPort();
            boolean validOrigin = origin.equals(supplied) || backendOrigin.equals(supplied);
            if ((supplied != null && !validOrigin) || (supplied == null && tieneCookieDeSesion(req))) {
                res.setStatus(403);
                res.setContentType("application/json;charset=UTF-8");
                res.getWriter().write("{\"error\":\"Origen de solicitud no permitido.\"}");
                return;
            }
        }
        chain.doFilter(req, res);
    }

    private boolean tieneCookieDeSesion(HttpServletRequest request) {
        if (request.getCookies() == null) return false;
        for (var cookie : request.getCookies()) {
            if (Auth.COOKIE.equals(cookie.getName())) return true;
        }
        return false;
    }
}
