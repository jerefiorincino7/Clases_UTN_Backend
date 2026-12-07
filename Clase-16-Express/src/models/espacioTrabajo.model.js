import mongoose from "mongoose"

const espacioTrabajoSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    fecha_creacion: {
        type: Date,
        default: Date.now
    }
})

export const ESPACIOS_TRABAJO_COLLECTION_NAME = "espaciosTrabajo"

const EspacioTrabajo = mongoose.model(ESPACIOS_TRABAJO_COLLECTION_NAME, espacioTrabajoSchema)
export default EspacioTrabajo