# Yeroi Portfolio
1. Crea un repositorio público llamado `yeroi.github.io` en GitHub.
2. Extrae el ZIP y sube los archivos directamente a la raíz del repositorio.
3. En Settings > Pages, selecciona Deploy from a branch, main, / (root), Save.
4. Abre https://yeroi.github.io/ cuando termine el despliegue.

La web consulta la API pública de GitHub al cargar. No necesita tokens ni dependencias. GitHub limita las solicitudes anónimas; si falla, muestra los datos guardados de una visita anterior cuando existen. Las descripciones y la bio de GitHub se muestran en su idioma original. Los proyectos destacados no vinculados se muestran como anunciados; edita el array featured de app.js para ajustar nombres y coincidencias. Las skills se calculan con el lenguaje principal de cada repositorio.

Language is selected from the browser preference on first visit (Spanish or English); manual selection is saved locally. No IP geolocation service is used.
