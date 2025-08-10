import {  Router } from 'express'
import product from './product.js'
import products from './products.js'
import auth from './auth.js'

import { authMiddleware } from '../middlewares/auth.js'

import logger from '../middlewares/logger.js'


export default () => {

  const router = Router()


  router.get('/', (req  , res ) => {

    res.send('entering api router')
  })

 router.use('/product' , product())
 router.use('/products' ,authMiddleware, products())
 router.use('/auth',auth())
  

  return router

}

