import Activity, { ActivityCategory, ICoordenadas } from '../models/Activity';
import DateModel from '../models/Date';

// Las actividades del mapa: sitios que recomienda gente que ha ido allí en una cita. Cualquier usuario
// puede verlas y crear una; solo quien la ha creado puede editarla, y solo el admin puede borrarla.
// Quien la crea sale siempre del token, nunca del body. Los comentarios irán por su propia ruta.

// Quien la ha creado llega con su nombre (y su foto, para el mapa). Con withInactive, para que una
// actividad de alguien que ya está desactivado siga mostrando quién la recomendó en vez de null
const POPULATE_CREATOR = { path: 'creadoPor', select: 'name photo', options: { withInactive: true } };

// En el detalle, también el nombre de quien escribe cada comentario
const POPULATE_COMMENTS = { path: 'comentarios.usuario', select: 'name photo', options: { withInactive: true } };

// Lo que puede salir mal. El controlador lo traduce a un codigo HTTP
export type ActivityError = 'not-found' | 'not-owner' | 'date-not-yours';

// Lo que manda el usuario al crear una actividad (sin creadoPor ni comentarios)
export interface NewActivity {
    nombre: string;
    ubicacion: string;
    categoria: ActivityCategory;
    coordenadas: ICoordenadas;
    horario?: string;
    cita?: string;
}

// Al editar llega lo mismo, pero todo es opcional
export type ActivityChanges = Partial<NewActivity>;

// ¿Es esta cita del usuario? Solo se puede enlazar una actividad a un Date en el que estás tú
const isMyDate = async (dateId: string, userId: string) => {
    const date = await DateModel.findOne({ _id: dateId, users: userId });

    return date !== null;
};

// Funcion que devuelve todas las actividades, para pintarlas en el mapa. Sin paginar: el mapa necesita
// todos los marcadores a la vez. Primero las más nuevas
export const getActivities = () => {
    return Activity.find().populate(POPULATE_CREATOR).sort({ createdAt: -1 });
};

// Funcion que busca una actividad por su id, entera: con quien la creó y los comentarios. null si no existe (404)
export const getActivityById = (activityId: string) => {
    return Activity.findById(activityId).populate([POPULATE_CREATOR, POPULATE_COMMENTS]);
};

// Funcion que crea una actividad. creadoPor es quien hace la peticion (sale del token).
// Si se manda una cita, tiene que ser del usuario (422)
export const createActivity = async (userId: string, data: NewActivity) => {
    if (data.cita && !(await isMyDate(data.cita, userId))) {
        return { error: 'date-not-yours' as const };
    }

    const created = await Activity.create({ ...data, creadoPor: userId });

    return { activity: await created.populate(POPULATE_CREATOR) };
};

// Funcion que edita una actividad. Comprueba, por orden: que existe (404), que la ha creado quien la
// edita (403) y, si se cambia la cita, que es suya (422). creadoPor no se puede cambiar: Joi ya no lo
// acepta en el body, y aqui solo se copian los campos que se pueden editar
export const updateActivity = async (activityId: string, userId: string, changes: ActivityChanges) => {
    const activity = await Activity.findById(activityId);

    if (!activity) {
        return { error: 'not-found' as const };
    }

    if (String(activity.creadoPor) !== userId) {
        return { error: 'not-owner' as const };
    }

    if (changes.cita && !(await isMyDate(changes.cita, userId))) {
        return { error: 'date-not-yours' as const };
    }

    activity.set(changes);

    // save() vuelve a pasar las validaciones del modelo (por ejemplo, el rango de las coordenadas)
    await activity.save();

    return { activity: await activity.populate(POPULATE_CREATOR) };
};

// Funcion que borra una actividad para siempre (solo admin). Devuelve null si no existe (404)
export const deleteActivity = (activityId: string) => {
    return Activity.findByIdAndDelete(activityId);
};

export default { getActivities, getActivityById, createActivity, updateActivity, deleteActivity };
