import { Router } from "express";


export default () => {
  const router = Router();

  router.post('/', async (req, res) => {
    try {
      const supabase = req.app.get('supabase');
      const { name, price, description,image_url } = req.body;
      const user_id = req.user?.userId;

      if (!user_id) {
        return res.status(401).json({
          code: 401,
          message: "User is not authenticated"
        });
      }

      if (!name || !price) {
        return res.status(400).json({
          code: 400,
          message: "Name and price are required"
        });
      }

      const newProduct = {
        name,
        price,
        description: description || "",
        image_url:image_url || "",
        user_id,
        is_sold: false
      };

      const { data, error } = await supabase
        .from("products")
        .insert([newProduct])
        .select()
        .single();

      if (error) {
        return res.status(400).json({
          code: 400,
          message: error.message
        });
      }

      return res.status(201).json({
        code: 201,
        data,
        message: "Product added successfully"
      });

    } catch (error) {
      return res.status(500).json({
        code: 500,
        message: error.message
      });
    }
  });




  router.get('/myproducts',  async (req, res) => {
    try {
      const supabase = req.app.get('supabase');
      const { userId: user_id } = req.user;

      const { data, error } = await supabase
        .from('users')
        .select(`
          *,
          products (
            id,
            name,
            price,
            description,
            image_url,
            is_sold,
            created_at
          )
        `)
        .eq('id', user_id)
        .single();

      if (error) {
        return res.status(500).json({
          code: 500,
          message: error.message
        });
      }

      return res.status(200).json({
        code: 200,
        data
      });

    } catch (error) {
      return res.status(500).json({
        code: 500,
        message: error.message
      });
    }
  });



  
  router.post('/:id/buyproducts', async (req, res) => {
    try {
      const supabase = req.app.get("supabase");
      const userId = req.user.userId;
      const productId = req.params.id;

     
      const { data: product, error: fetchError } = await supabase
        .from("products")
        .select("*")
        .eq("id", productId)
        .single();

      if (fetchError || !product) {
        return res.status(404).json({
          code: 404,
          message: "Product not found"
        });
      }

     
      if (product.user_id === userId) {
        return res.status(403).json({
          code: 403,
          message: "You cannot buy your own product"
        });
      }

      if (product.is_sold) {
        return res.status(403).json({
          code: 403,
          message: "Product already sold"
        });
      }

      
      const { error: updateError } = await supabase
        .from("products")
        .update({ is_sold: true ,purchaser_id:userId})
        .eq("id", productId);

      if (updateError) {
        return res.status(500).json({
          code: 500,
          message: updateError.message
        });
      }

      return res.status(200).json({
        code: 200,
        message: "Product purchased successfully"
      });

    } catch (error) {
      return res.status(500).json({
        code: 500,
        message: error.message
      });
    }
  });



  router.get('/purchased',  async (req, res) => {
  try {
    const supabase = req.app.get('supabase');
    const userId = req.user.userId;

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('purchaser_id', userId);

    if (error) {
      return res.status(500).json({ code: 500, message: error.message });
    }

    return res.status(200).json({
      code: 200,
      data
    });

  } catch (error) {
    return res.status(500).json({ code: 500, message: error.message });
  }
});


router.post('/myproducts/:id/cancel',  async (req, res) => {
  const supabase = req.app.get('supabase');
  const userId = req.user.userId;
  const productId = req.params.id;


  const { data: product, error: fetchError } = await supabase
    .from('products')
    .select('*')
    .eq('id', productId)
    .eq('purchaser_id', userId)
    .single();

  if (fetchError || !product) {
    return res.status(403).json({
      code: 403,
      message: "You can only cancel your own purchases."
    });
  }

  const { error: updateError } = await supabase
    .from('products')
    .update({ is_sold: false, purchaser_id: null })
    .eq('id', productId);

  if (updateError) {
    return res.status(500).json({
      code: 500,
      message: updateError.message
    });
  }

  return res.status(200).json({
    code: 200,
    message: "Purchase canceled successfully."
  });
});


router.delete('/myproducts/:id',  async (req, res) => {
  const supabase = req.app.get('supabase');
  const userId = req.user.userId;
  const productId = req.params.id;

 
  const { data: product, error } = await supabase
    .from('products')
    .select('id, user_id')
    .eq('id', productId)
    .single();

  if (error || !product) {
    return res.status(404).json({
      code: 404,
      message: "Product not found."
    });
  }

  if (product.user_id !== userId) {
    return res.status(403).json({
      code: 403,
      message: "You are not allowed to delete this product."
    });
  }

  
  const { error: deleteError } = await supabase
    .from('products')
    .delete()
    .eq('id', productId);

  if (deleteError) {
    return res.status(500).json({
      code: 500,
      message: deleteError.message
    });
  }

  return res.status(200).json({
    code: 200,
    message: "Product deleted successfully."
  });
});



router.put('/myproducts/:id', async (req, res) => {
  const supabase = req.app.get('supabase');
  const userId = req.user.userId;
  const productId = req.params.id;
  const { name, price, description ,image_url } = req.body;

 
  const { data: product, error } = await supabase
    .from('products')
    .select('id, user_id')
    .eq('id', productId)
    .single();

  if (error || !product) {
    return res.status(404).json({
      code: 404,
      message: "Product not found."
    });
  }

  if (product.user_id !== userId) {
    return res.status(403).json({
      code: 403,
      message: "You are not allowed to edit this product."
    });
  }

 
  const { data: updatedProduct, error: updateError } = await supabase
    .from('products')
    .update({ name, price, description ,image_url})
    .eq('id', productId)
    .select()
    .single();

  if (updateError) {
    return res.status(500).json({
      code: 500,
      message: updateError.message
    });
  }

  return res.status(200).json({
    code: 200,
    message: "Product updated successfully.",
    data: updatedProduct
  });
});



   
 router.get("/:id", async (req, res) => {
        try {
            const supabase = req.app.get("supabase");
            const { id } = req.params;

            const { data, error } = await supabase
                .from("products")
                .select(`
                    *,
                    users (
                        id,
                        email,
                        first_name,
                        last_name
                    )
                `)
                .eq("id", id)
                .single();

            if (error) {
                return res.status(500).json({
                    code: 500,
                    message: error.message,
                });
            }

            if (!data) {
                return res.status(404).json({
                    code: 404,
                    message: "Product not found",
                });
            }

            return res.status(200).json({
                code: 200,
                data,
            });
        } catch (error) {
            return res.status(500).json({
                code: 500,
                message: error.message,
            });
        }
    });




   

  return router;
};


