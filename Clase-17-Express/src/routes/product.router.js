import express from 'express'
import authMiddleware from '../middlewares/auth.middleware.js'
import productController from '../controllers/product.controller.js'


const productRouter = express.Router()


productRouter.get(
    '/', 
    productController.list
)

productRouter.post(
    '/', 
    authMiddleware,
    productController.create
)

productRouter.get(
    '/:product_id',
    productController.detail
)

productRouter.delete(
    '/:product_id',
    productController.remove
)

productRouter.put(
    '/:product_id',
    productController.update
)


export default productRouter
