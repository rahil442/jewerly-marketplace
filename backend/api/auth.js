import { Router } from "express";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export default () => {
    const router = Router();
    const JWT_SECRET = process.env.JWT_SECRET
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;



    router.post("/signup", async (req, res) => {


        try {

            const supabase = req.app.get('supabase')
            const { email, password, first_name, last_name } = req.body

            if (!email || !password) {
                return res.status(400).json({
                    code: 400,
                    message: " email and password are required"

                })

            }
            if (!emailRegex.test(email)) {
                return res.status(400).json({
                    code: 400,
                    message: "Invalid email format. Please use a valid email address"
                })
            }
            if (!passwordRegex.test(password)) {
                return res.status(400).json({
                    code: 400,
                    message: "Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character "
                })
            }
          
            const { data, error } = await supabase.from("users").select("id").eq("email", email).single()
            if (data) {
                res.status(400).json({
                    code: 400,
                    message: "email already used"
                })
            }
            const hashedpassword = await bcrypt.hash(password, 10)
            const user = {
                email,
                password: hashedpassword,
                first_name,
                last_name,
            }
            const { data: dataUser, error: errorUser } = await supabase.from("users").insert([user]).select()

            if (errorUser) {
                return res.status(500).json({
                    code: 500,
                    message: errorUser.message
                });
            }

            console.log("dataUser[0] =>", dataUser[0]);

            const token = jwt.sign(
                
                { userId: dataUser[0].id, email: dataUser[0].email }, JWT_SECRET,
                { expiresIn: "24h" }

            )
            return res.status(200).json({
                code: 200,
                data: {
                    user: dataUser[0],
                    token
                }
            });

        }
        catch (error) {
            return res.status(500).json({
                code: 500,
                message: error.message
            });
        }

    });





    router.post("/login", async (req, res) => {
        try {
            const supabase = req.app.get("supabase")
            const { email, password } = req.body;
            console.log(email)

            if (!emailRegex.test(email)) {
                return res.status(400).json({
                    code: 400,
                    message: "invalid email format"
                })
            }
            const { data: dataUser, error: errorUser } = await supabase.from("users").select("*").eq("email", email).single()
            if (!dataUser) {
                return res.status(401).json({

                    code: 401,
                    message: "invalid email"
                })
            }



            const verifypassword = await bcrypt.compare(password, dataUser.password);
            if (!verifypassword) {
                return res.status(400).json({
                    code: 400,
                    message: "invalid password"

                })
            }

            const token = jwt.sign(
                { userId: dataUser.id, email: dataUser.email }, JWT_SECRET,
                { expiresIn: "24h" }
            )
            return res.json({
                code: 200,
                data: {
                    user: dataUser,
                    token

                }
            })
        }

        catch (error) {
            return res.status(500).json({
                code: 500,
                message: error.message
            });
        }

    });

    

    return router;

};