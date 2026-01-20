import express from "express"
import cors from 'cors'
import { Environment,  Paddle, LogLevel, CreateCustomerRequestBody, CreateTransactionRequestBody, EventName} from "@paddle/paddle-node-sdk"
import router from "./router/index.js"

// customer id : ctm_01kfb6n7gyztyk7qd4jq90tete

const app = express()
const PORT = process.env.PORT
const paddlekey = process.env.PADDLE_SERVER_API_KEY!

const paddle = new Paddle(paddlekey, {
    environment : Environment.sandbox,
    logLevel : LogLevel.error,
})

app.use(cors({
    origin : 'http://localhost:3000',
    methods : ['GET','POST','PUT','DELETE','OPTIONS'],
    credentials : true
}))
app.use("/api", router)
app.use(express.json())
app.use(express.urlencoded({extended : true}))

app.post("/api/create-customer", async(req, res) => {
    if(!paddle){
        return res.status(500).json({error : "Paddle instance not found"})
    }
    try {
        const customer = await paddle.customers.create(req.body)
        return res.status(201).json({
            data : customer
        })
    } catch (error) {
        console.error('Error creating customer:', error)
        return res.status(500).json({
            error : "Failed to create customer"
        })
    }
})

app.post("/api/base/create-transaction", async(req, res) => {
    if(!paddle){
        return res.status(500).json({error : "Paddle instance not found"})
    }
        try {
        const transaction = await paddle.transactions.create({
            customerId : req.body.customerId,
            items : [
                {
                    priceId : process.env.BASE_PLAN_PRICE_ID!,
                    quantity : 1
                }
            ] 
        })
        return res.status(200).json({
            transaction,
        })
    } catch (e) {
        console.error('Error creating customer:', e)
        return res.status(500).json({
            error : "Failed to create checkout"
        })
    }
})

// app.post('/api/webhook', express.raw({ type: 'application/json' }), async (req: Request, res: Response) => {
//   const signature = req.headers['paddle-signature'];
//   if(!signature){
//     console.log("signature not found")
//   }
//   // req.body should be of type `buffer`, convert to string before passing it to `unmarshal`. 
//   // If express returned a JSON, remove any other middleware that might have processed raw request to object
//   const rawRequestBody = req.body!.toString();
//   // Replace `WEBHOOK_SECRET_KEY` with the secret key in notifications from vendor dashboard
//   const secretKey = process.env.PADDLE_WEBHOOK_SECRET|| '';
//   try {
//     if (signature && rawRequestBody) {
//       // The `unmarshal` function will validate the integrity of the webhook and return an entity
//       const eventData = await paddle.webhooks.unmarshal(rawRequestBody, secretKey, signature);
//       switch (eventData.eventType) {
//         case EventName.TransactionCreated:
//           console.log(`transaction ${eventData.data.id} was created`);
//           break;
//         case EventName.SubscriptionUpdated:
//           console.log(`Subscription ${eventData.data.id} was updated`);
//           break;
//         default:
//           console.log(eventData.eventType);
//       }
//     } else {
//       console.log('Signature missing in header');
//     }
//   } catch (e) {
//     // Handle signature mismatch or other runtime errors
//     console.log(e);
//   }
//   // Return a response to acknowledge
//   res.json();
// });




app.listen(PORT, () => console.log(`Server running on ${PORT}`))