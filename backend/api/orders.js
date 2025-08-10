import { Router } from "express";

export default () => {
    const router = Router()

    router.get('/', async (req, res) => {
        const supabase = req.app.get('supabase')

        const { data, error } = await supabase.from("orders").select("*")

        if (error) {
            res.send({
                code: 400,
                message: error.message
            })
        }

        res.send({
            code: 200,
            data
        })
    })
      
 

    router.post('/', async (req, res) => {
        const supabase = req.app.get('supabase')
        const { user_id, product_id, number } = req.body

        if (!user_id || !product_id || typeof number !== 'number' || number === 0) {
            return res.send({
                code: 400,
                message: 'You have to specify a user and a product and a number'
            })
        }

        //Check if user exists

        const { data: dataUser, error: errorUser } = await supabase.from("users").select("id").eq("id", user_id).single()

        if (!dataUser || errorUser) {
            return res.send({
                code: 401,
                message: errorUser?.message || "User not found"
            })
        }

        // Get the product price and stock
        const { data: dataPr, error: errorPr } = await supabase.from("products").select("price, stock").eq("id", product_id).single()
        // {data: ..., error: ...}

        // Check if product exist and check stock
        if (!dataPr || errorPr || number > dataPr.stock) {
            return res.send({
                code: 404,
                message: errorPr?.message || 'Product not found or unsufficient stock'
            })
        }

        const price = dataPr.price
        const total = price * number

        // Insert of order
        const { data, error } = await supabase.from("orders").insert([{ user_id, product_id, number, total }]).select("*").single()

        if (!data || error) {
            return res.send({
                code: 500,
                message: error?.message || 'Error inserting order please try again.'
            })
        }

        // Update stock of product
        const { data: dataUpdate, error: errorUpdate } = await supabase.from("products").update(
            {
                stock: dataPr.stock - number
            }
        ).eq("id", product_id).select("stock").single()

        if (!dataUpdate || errorUpdate || dataUpdate.stock === dataPr.stock) {
            return res.send({
                code: 500,
                message: 'Error updating stock of product'
            })
        }
        
        // Send order created in the response
        return res.send({
            code: 200,
            data
        })

    })
    

    router.delete('/', async (req, res) => {
        const supabase = req.app.get('supabase')
        const { id } = req.body

        if (!id) {
            res.send({
                code: 401,
                message: 'ID of product is required'
            })
        }

        const existProduct = await supabase.from("orders").select("*").eq("id", id).single()

        if (!existProduct?.data) {
            res.send({
                message: 'Product with specified ID does not exist'
            })
        }

        const { data, error } = await supabase.from("orders").delete().eq('id', id).select("*")

        if (error) {
            res.send({
                code: 400,
                message: error.message
            })
        }

        res.send({
            code: 200,
            data
        })
    })

    router.put('/:id', async (req, res) => {
        const supabase = req.app.get('supabase')
        const { id  } = req.params
         
        if (!id){
            res.send({
                message: "id is required"
            })
        }



    })

    return router
}