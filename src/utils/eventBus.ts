import mitt from 'mitt'

type Events = {
    publishCompleted: void
}

const eventBus = mitt<Events>()

export default eventBus
