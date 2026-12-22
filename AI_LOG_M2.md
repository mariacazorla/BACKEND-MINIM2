# AI LOG — Mínimo 2: mapa de extraescolares (backend)

## Prompt 1 — Modelo Activity

**Prompt:**

> La idea es hacer una sección con un mapa donde se vean actividades que recomienda la gente que ha tenido una cita en un sitio y le ha gustado. Cualquiera tiene que poder añadir un sitio y poner cómo es. El mapa será de OpenStreetMap.
>
> Vamos a empezar por el backend, pero de momento solo el modelo, nada de rutas ni services. Vamos a crear el modelo Activity en src/models/Activity.ts, igual que están hechos Grade.ts y Date.ts, con sus interfaces, comentarios en castellano, timestamps y sin versionKey. Los campos en castellano:
> - nombre: el nombre de la actividad (obligatorio)
> - ubicacion: cómo se llama el sitio (obligatorio)
> - categoria: deporte, musica, bar_restaurante, paseo, cultura u otro (obligatorio)
> - coordenadas: latitud y longitud, las dos obligatorias
> - horario: opcional
> - creadoPor: el usuario que la recomienda (obligatorio). Luego lo sacaremos del token, no del body
> - cita: el Date en el que fueron a ese sitio (opcional)
> - comentarios: opcional, una lista donde cualquiera puede dejar su comentario, con el usuario, el texto y la fecha

**Resultado:** Se crea `src/models/Activity.ts`. Las categorías van en un enum, las coordenadas llevan `min`/`max` para validar la latitud y la longitud, y los comentarios son una lista que empieza vacía. `creadoPor` y `cita` apuntan a `User` y a `Date`.

## Prompt 2 — CRUD de las actividades

**Prompt:**

> Vale, ahora vamos con el CRUD de las actividades. Lo hacemos igual que los de Report y Orla: primero el Joi, luego el service, el controller y las rutas, y lo registramos en server.ts y en Swagger.
>
> Las rutas serían estas, y para todas hay que estar logueado:
> - GET /activities: todas las actividades para pintarlas en el mapa. Sin paginar, que el mapa las necesita todas
> - GET /activities/:id: para ver una entera
> - POST /activities: crear una. La puede crear cualquiera, y el creadoPor sale del token, no del body
> - PUT /activities/:id: editarla, pero solo quien la ha creado. Si es otro, error. Y el creadoPor no se puede cambiar
> - DELETE /activities/:id: borrarla, y eso solo el admin
>
> Si la actividad no existe, error. Si se manda una cita, tiene que ser tuya, y si no, error. En los GET nos traemos el nombre del que la ha creado con populate. Los comentarios de momento los dejamos, que los haremos luego en otra ruta.

**Resultado:** Se hacen el Joi, `ActivityService.ts`, el controller y las rutas, y se registran en `server.ts` (`/activities`) y en Swagger. Responde 401 sin sesión, 403 si edita alguien que no la ha creado o si borra alguien que no es admin, 404 si no existe y 422 si los datos están mal o la cita no es tuya. Lo probamos con peticiones de verdad a la API y todo responde bien.

## Prompt 3 — Actividades de prueba

**Prompt:**

> Vamos a meter 3 actividades de prueba en el backend, con los demás datos de prueba que ya tenemos, para que cuando alguien arranque el proyecto el mapa no salga vacío. Que sean sitios de verdad de Castelldefels, de categorías distintas y recomendados por los usuarios de prueba que ya hay, y que alguna tenga horario y otra no. Y que cuando se vuelvan a cargar los datos de prueba se borren las actividades de antes, como pasa con todo lo demás.

**Resultado:** Se añaden 3 sitios en `seed-data.ts`: la playa (de Laia, sin horario), el castillo (de Pau) y el Canal Olímpic (de Usuario). En `seed.ts` se crean después del resto de datos y con `--reset` se borran las de antes. Lo cargamos y el mapa ya sale con los 3 corazones.
