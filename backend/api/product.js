import { Router } from "express";


export default () => {
    const router = Router();




   

 router.get("/allproducts", async (req, res) => {
        const supabase = req.app.get("supabase");
console.log("produuuuuuuucts")
        const { data, error } = await supabase
            .from("products")
            .select("*");

        if (error) return res.status(500).json({ error: error.message });
        return res.json(data);
    });

   
router.get("/", async (req, res) => {
  try {
    const supabase = req.app.get("supabase");

    const { name, price } = req.query;

   let query = supabase
      .from("products")
      .select("*")
      

   
    if (name) {
      query = query.ilike("name", `%${name}%`);
    }

  
    if (price) {
      query = query.eq("price", Number(price));
    }

    const { data, error } = await query;

    if (error) {
      return res.status(500).json({
        code: 500,
        message: error.message,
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