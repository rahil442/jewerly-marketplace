import express from 'express'
import dotenv from "dotenv"
dotenv.config()
import api from './api/index.js'
import cors from "cors";



import { createClient } from '@supabase/supabase-js'
import logger from './middlewares/logger.js'


const db =createClient(
    'https://ggiartqxlnvvuqhyqsbn.supabase.co',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdnaWFydHF4bG52dnVxaHlxc2JuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM0NTQwNjIsImV4cCI6MjA2OTAzMDA2Mn0.CpVU8WYwZGGNi3rzlRfJDVcA3lusRmq-m0pxoqo0n-I'
)



const app = express()



const allowedOrigins =[
  'http://localhost:5173'
] 

app.use(
    cors({
        origin: function (origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                callback(new Error("Not allowed by CORS"));
            }
        },
        methods: ['POST', 'OPTIONS', 'GET', 'PUT', 'DELETE'],
        allowedHeaders: ['Content-Type', 'x-access-token', 'Authorization'],
        credentials: true,
    })
);



app.use(express.json())
const PORT = process.env.PORT
   
 const port = 3000
  
  app.set('supabase', db)
  app.use(logger)

  app.get('/' , (req ,res)=>{
    res.send('hello')
  })
 
      app.use('/api',api())
    



  app.listen(port,()=>{
    console.log(`server is running on port ${port}`)
  })