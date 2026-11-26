package cl.petsduoc;

import io.swagger.v3.oas.annotations.media.Schema;

public record DatosGato(
    @Schema(example = "Nube") String nombre,
    @Schema(example = "Una gatita curiosa que busca un hogar tranquilo.") String descripcion,
    @Schema(example = "6 meses") String edad,
    @Schema(allowableValues = {"Hembra", "Macho"}, example = "Hembra") String sexo,
    @Schema(example = "img/nube.jfif") String imagen
) {}
