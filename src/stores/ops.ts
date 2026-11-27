import { defineStore } from 'pinia'
import { ref } from 'vue'
import { DRIVERS, ROUTES, SHIPMENTS, VEHICLES } from '@/data/mock'
import { EMPTY_SHIPMENT_FILTERS, type ShipmentFilters } from '@/data/query'
import type {
  Coord,
  DeliveryRoute,
  Driver,
  RouteStatus,
  RouteStop,
  Shipment,
  ShipmentStatus,
  Vehicle,
} from '@/data/types'

// Default location label for a manually-appended tracking event.
const STATUS_LABEL: Record<ShipmentStatus, string> = {
  criado: 'Pedido registrado',
  coletado: 'Coleta realizada',
  em_transito: 'Em trânsito',
  saiu_entrega: 'Saiu para entrega',
  entregue: 'Entregue ao destinatário',
  falha: 'Tentativa de entrega falhou',
}

let routeSeq = ROUTES.length

export const useOpsStore = defineStore(
  'lg-ops',
  () => {
    const shipments = ref<Shipment[]>([...SHIPMENTS])
    const routes = ref<DeliveryRoute[]>([...ROUTES])
    const drivers = ref<Driver[]>([...DRIVERS])
    const vehicles = ref<Vehicle[]>([...VEHICLES])

    const filters = ref<ShipmentFilters>({ ...EMPTY_SHIPMENT_FILTERS })

    function setFilters(patch: Partial<ShipmentFilters>) {
      filters.value = { ...filters.value, ...patch }
    }
    function resetFilters() {
      filters.value = { ...EMPTY_SHIPMENT_FILTERS }
    }

    /** Advance a shipment to a new status, appending a tracking event timeline entry. */
    function setShipmentStatus(id: number, status: ShipmentStatus, location?: string) {
      const now = new Date().toISOString()
      shipments.value = shipments.value.map((s) => {
        if (s.id !== id) return s
        const event = { at: now, status, location: location ?? STATUS_LABEL[status] }
        return {
          ...s,
          status,
          deliveredAt: status === 'entregue' ? now : s.deliveredAt,
          events: [...s.events, event],
        }
      })
    }

    /** Create a new route from a driver/vehicle + ordered shipment ids. */
    function createRoute(input: {
      driverId: number
      vehicleId: number
      date: string
      shipmentIds: number[]
    }): DeliveryRoute {
      const { driverId, vehicleId, date, shipmentIds } = input
      const id = ++routeSeq
      const list = shipments.value
      const stops: RouteStop[] = shipmentIds.map((sid, i) => {
        const shp = list.find((s) => s.id === sid)
        const coord: Coord = shp?.destination.coord ?? { x: 50, y: 50, label: '—' }
        return { seq: i + 1, shipmentId: sid, coord, done: false, window: `${String(8 + i).padStart(2, '0')}:00` }
      })
      // mock distance from consecutive stop coords
      let distanceKm = 0
      for (let i = 1; i < stops.length; i++) {
        const a = stops[i - 1].coord
        const b = stops[i].coord
        distanceKm += Math.round(Math.hypot(b.x - a.x, b.y - a.y) * 9)
      }
      distanceKm = Math.max(12, distanceKm)
      const route: DeliveryRoute = {
        id,
        code: `ROT-${String(id).padStart(3, '0')}`,
        driverId,
        vehicleId,
        date,
        status: 'planejada',
        stops,
        distanceKm,
        durationMin: Math.max(40, Math.round((distanceKm / 38) * 60)),
      }
      routes.value = [route, ...routes.value]
      return route
    }

    function setRouteStatus(id: number, status: RouteStatus) {
      routes.value = routes.value.map((r) =>
        r.id === id
          ? { ...r, status, stops: status === 'concluida' ? r.stops.map((s) => ({ ...s, done: true })) : r.stops }
          : r
      )
    }

    /** Reassign the driver of a route. */
    function assignDriver(routeId: number, driverId: number) {
      routes.value = routes.value.map((r) => (r.id === routeId ? { ...r, driverId } : r))
    }

    function reset() {
      shipments.value = [...SHIPMENTS]
      routes.value = [...ROUTES]
      drivers.value = [...DRIVERS]
      vehicles.value = [...VEHICLES]
      filters.value = { ...EMPTY_SHIPMENT_FILTERS }
    }

    return {
      shipments,
      routes,
      drivers,
      vehicles,
      filters,
      setFilters,
      resetFilters,
      setShipmentStatus,
      createRoute,
      setRouteStatus,
      assignDriver,
      reset,
    }
  },
  {
    persist: {
      key: 'lg-ops',
      // Persist the working dataset + filters so demo edits + filters survive reloads.
      pick: ['shipments', 'routes', 'filters'],
    },
  }
)
