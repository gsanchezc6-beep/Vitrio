// Galería del producto: cada miniatura cambia la imagen principal.
// Para añadir más imágenes basta con agregar otro botón .gallery__thumb en el HTML.
const mainImage = document.querySelector("#imagen-principal");
const thumbs = document.querySelectorAll(".gallery__thumb");

thumbs.forEach((thumb) => {
  thumb.addEventListener("click", () => {
    mainImage.src = thumb.dataset.image;
    thumbs.forEach((other) => other.setAttribute("aria-pressed", String(other === thumb)));
  });
});
