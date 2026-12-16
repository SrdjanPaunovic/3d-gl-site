import { onRequest } from 'firebase-functions/v2/https'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import { quote } from './pricing.js'
import { order } from './order.js'

initializeApp()
export const signApi = onRequest(
  {
    region: 'europe-west1',
    memory: '1GiB',
    concurrency: 1,
    maxInstances: 5,
  },
  async (req, res) => {
    res.set('Cache-Control', 'no-store')
    if (
      req.method !== 'POST' ||
      !req.is('application/json') ||
      req.rawBody.length > 100000
    ) {
      res.sendStatus(400)
      return
    }
    try {
      if (req.path === '/api/sign/quote') {
        res.json({ price: quote(req.body.design) })
        return
      }
      if (req.path === '/api/sign/order') {
        if (
          process.env.FUNCTIONS_EMULATOR &&
          !process.env.FIRESTORE_EMULATOR_HOST
        ) {
          res.sendStatus(503)
          return
        }
        const db = getFirestore()
        const data = await order(req.body, async (id) =>
          (await db.collection('products').doc(id).get()).data(),
        )
        const ref = await db
          .collection('orders')
          .add({
            ...data,
            signPriced: true,
            createdAt: FieldValue.serverTimestamp(),
          })
        res.json({ id: ref.id, orderNumber: data.orderNumber })
        return
      }
      res.sendStatus(404)
    } catch {
      res.sendStatus(422)
    }
  },
)
