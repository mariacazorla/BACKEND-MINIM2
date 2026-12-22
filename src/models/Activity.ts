import mongoose, { Document, Schema } from 'mongoose';

// Una actividad del mapa: un sitio que recomienda alguien que ha ido allí en una cita y le ha gustado.
// Cualquier usuario puede añadir una, y cada una sale como un marcador en el mapa de OpenStreetMap.

// Los tipos de actividad que se pueden recomendar. Se guardan sin espacios ni barras; la pantalla
// se encarga de mostrarlos bonitos (por ejemplo, bar_restaurante como "Bar / restaurante")
export const ACTIVITY_CATEGORIES = ['deporte', 'musica', 'bar_restaurante', 'paseo', 'cultura', 'otro'] as const;
export type ActivityCategory = (typeof ACTIVITY_CATEGORIES)[number];

// Dónde está el sitio, para poner el marcador en el mapa
export interface ICoordenadas {
    // Norte-sur: va de -90 (polo sur) a 90 (polo norte)
    latitud: number;

    // Este-oeste: va de -180 a 180
    longitud: number;
}

// Un comentario que deja cualquier usuario sobre la actividad
export interface IComentario {
    // Quien lo escribe
    usuario: mongoose.Types.ObjectId | string;

    texto: string;

    // Cuando lo escribió
    fecha: Date;
}

export interface IActivity {
    // El nombre de la actividad, por ejemplo "Tarde de pádel"
    nombre: string;

    // El nombre del sitio, por ejemplo "Club de Pádel Castelldefels"
    ubicacion: string;

    categoria: ActivityCategory;

    coordenadas: ICoordenadas;

    // Cuándo se puede ir, por ejemplo "De lunes a viernes, de 17:00 a 22:00". Es opcional
    horario?: string;

    // Quien la recomienda. Más adelante saldrá del token del usuario, nunca del body,
    // para que nadie pueda publicar una actividad en nombre de otro
    creadoPor: mongoose.Types.ObjectId | string;

    // La cita (Date) en la que fueron a ese sitio. Es opcional
    cita?: mongoose.Types.ObjectId | string;

    // Los comentarios de los usuarios sobre la actividad
    comentarios: IComentario[];
}

// Esta interfaz junta los datos de la actividad con las propiedades de un documento de MongoDB
export interface IActivityModel extends IActivity, Document {}

// Esquema de las coordenadas. Es un subdocumento sin _id propio: siempre va dentro de su actividad.
// min y max hacen que Mongoose rechace unas coordenadas que no existen (el marcador saldría del mapa)
const CoordenadasSchema = new Schema<ICoordenadas>(
    {
        latitud: { type: Number, required: true, min: -90, max: 90 },

        longitud: { type: Number, required: true, min: -180, max: 180 }
    },
    { _id: false }
);

// Esquema de cada comentario. Son subdocumentos de la actividad, como el history de un Date.
// Este sí tiene su _id, por si más adelante se quiere borrar un comentario concreto
const ComentarioSchema = new Schema<IComentario>({
    usuario: { type: Schema.Types.ObjectId, ref: 'User', required: true },

    texto: { type: String, required: true, trim: true, maxlength: 500 },

    fecha: { type: Date, default: Date.now }
});

const ActivitySchema: Schema = new Schema(
    {
        nombre: { type: String, required: true, trim: true, maxlength: 100 },

        ubicacion: { type: String, required: true, trim: true, maxlength: 100 },

        categoria: { type: String, enum: ACTIVITY_CATEGORIES, required: true },

        coordenadas: { type: CoordenadasSchema, required: true },

        horario: { type: String, trim: true, maxlength: 200 },

        // Referencias: con populate, la consulta puede traer el nombre del usuario o los datos de la cita
        creadoPor: { type: Schema.Types.ObjectId, ref: 'User', required: true },

        cita: { type: Schema.Types.ObjectId, ref: 'Date' },

        // Si no se mandan comentarios, la actividad empieza con la lista vacía
        comentarios: { type: [ComentarioSchema], default: [] }
    },
    {
        // createdAt nos dice cuándo se recomendó; updatedAt, si se editó después
        timestamps: true,

        versionKey: false
    }
);

export default mongoose.model<IActivityModel>('Activity', ActivitySchema);
