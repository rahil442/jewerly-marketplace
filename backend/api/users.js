import { Router } from "express";
import bcrypt from "bcryptjs";


export default () => {
    const router = Router();

    // Get user profile with their products and orders    
    router.get('/profile', async (req, res) => {
        try {
            const supabase = req.app.get('supabase');
            const { userId: user_id } = req.user;

            // Get user details with their products and orders
            const { data, error } = await supabase
                .from('users')
                .select(`
                    *,
                    products!products_user_id_fkey (                                                                                      
                        id,
                        name,
                        price,
                        stock,
                        created_at
                    ),
                    orders!orders_user_id_fkey (
                        id,
                        product_id,
                        number,
                        total,
                       
                        created_at,
                        products!orders_product_id_fkey (
                            name,
                            price
                        )
                    )
                `)
                .eq('id', user_id)
                .single();
                console.log("user_id", req.user)

            if (error) {
                return res.status(500).json({
                    code: 500,
                    message: error.message
                });
            }

            // Calculate user statistics
            const stats = {
                total_products: data.products.length,
                total_orders: data.orders.length,
                total_spent: data.orders.reduce((sum, order) => sum + order.total, 0),
                total_earned: data.products.reduce((sum, product) => {
                    const productOrders = data.orders.filter(order =>
                        order.products && order.product_id === product.id
                    )
                    return sum + productOrders.reduce((orderSum, order) => orderSum + order.total, 0);
                }, 0)
            }

            return res.send({
                code: 200,
                data: {
                    ...data,
                    stats
                }
            });
        } catch (error) {
            return res.status(500).json({
                code: 500,
                message: error.message
            });
        }
    });

    // Update user profile
    router.put('/profile', async (req, res) => {
        try {
            const supabase = req.app.get('supabase');
            const { userId: user_id } = req.user;
            console.log(user_id)
            const { first_name, last_name, current_password, new_password } = req.body;
            // If updating password
            if (current_password && new_password) {
                if (!passwordRegex.test(new_password) && current_password === new_password) {
                    return res.send({
                        code: 400,
                        message: 'Password in wrong format or password already used'
                    })
                }
                // Get current user data
                const { data: user, error: userError } = await supabase
                    .from('users')
                    .select('password')
                    .eq('id', user_id)
                    .single();

                if (userError) {
                    return res.status(500).json({
                        code: 500,
                        message: userError.message
                    });
                }

                // Verify current password
                const isValidPassword = await bcrypt.compare(current_password, user.password);
                if (!isValidPassword) {
                    return res.status(401).json({
                        code: 401,
                        message: 'Current password is incorrect'
                    });
                }

                // Hash new password
                const hashedPassword = await bcrypt.hash(new_password, 10);

                // Update user with new password
                const { data, error } = await supabase
                    .from('users')
                    .update({
                        first_name,
                        last_name,
                        password: hashedPassword
                    })
                    .eq('id', user_id)
                    .select('id, email, first_name, last_name')
                    .single();

                if (error) {




                    return res.status(500).json({
                        code: 500,
                        message: error.message
                    });
                }

                return res.json({
                    code: 200,
                    data
                });
            }

            // Update profile without password change
            const { data, error } = await supabase
                .from('users')
                .update({
                    first_name,
                    last_name
                })
                .eq('id', user_id)
                .select('id, email, first_name, last_name')
                .single();

            if (error) {
                return res.status(500).json({
                    code: 500,
                    message: error.message
                });
            }

            return res.json({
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


 router.delete('/account', async (req, res) => {
    try {
        const supabase = req.app.get('supabase');
        const { userId: user_id } = req.user;
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({ code: 400, message: 'Password isrequired' });
        }


        const { data: user, error: userError } = await supabase
            .from('users')
            .select('password')
            .eq('id', user_id)
            .single();

        if (userError) {
            return res.status(500).json({ code: 500, message: userError.message });
        }

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            return res.status(401).json({ code: 401, message: 'Incorrect password' });
        }

        const { data: orders, error: ordersError } = await supabase
            .from('orders')
            .select('id')
            .eq('user_id', user_id)
            .eq('status', 'pending');

        if (ordersError) {
            return res.status(500).json({ code: 500, message: ordersError.message });
        }

        if (orders.length > 0) {
            return res.status(400).json({ code: 400, message: 'You have pending orders its cannot be deleted.' });
        }
        const { error: deleteError } = await supabase
            .from('users')
            .delete()
            .eq('id', user_id);

        if (deleteError) {
            return res.status(500).json({ code: 500, message: deleteError.message });
        }

        return res.json({ code: 200, message: 'Account deleted' });

    } catch (error) {
        return res.status(500).json({ code: 500, message: error.message });
    }
});




// Get comprehensive selling statistics
router.get('/selling-stats', async (req, res) => {
    try {
        const supabase = req.app.get('supabase');
        const { userId: user_id } = req.user;
        const { period = 'month' } = req.query; // Default to month, can be 'week', 'month', 'year', 'all'

        // Calculate date filter based on period
        let dateFilter = null;
        const now = new Date();

        switch (period) {
            case 'week':
                dateFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case 'month':
                dateFilter = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'year':
                dateFilter = new Date(now.getFullYear(), 0, 1);
                break;
            case 'all':
            default:
                dateFilter = null;
                break;
        }

        // Get user's products
        const { data: products, error: productsError } = await supabase
            .from('products')
            .select('id, name, price, stock, max_stock, created_at')
            .eq('user_id', user_id);

        if (productsError) {
            return res.status(500).json({
                code: 500,
                message: productsError.message
            });
        }

        // Get orders for user's products with date filtering
        let ordersQuery = supabase
            .from('orders')
            .select(`
                    id,
                    product_id,
                    number,
                    total,
                    status,
                    created_at,
                    products!orders_product_id_fkey (
                        id,
                        name,
                        price
                    )
                `)
            .in('product_id', products.map(p => p.id));//y5ayer orders li3andhom had productid

        if (dateFilter) {
            ordersQuery = ordersQuery.gte('created_at', dateFilter.toISOString());// hadok orders yadi brk li kbar 3la datefilter
        }

        const { data: orders, error: ordersError } = await ordersQuery;

        if (ordersError) {
            return res.status(500).json({
                code: 500,
                message: ordersError.message
            });
        }

        // Calculate comprehensive statistics
        const totalProducts = products.length;
        const totalOrders = orders.length;
        const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
        const totalProductsSold = orders.reduce((sum, order) => sum + order.number, 0);

        // Calculate top 5 selling products
        const productSales = {};

        orders.forEach(order => {
            const productId = order.product_id;
            if (!productSales[productId]) {
                productSales[productId] = {
                    product_id: productId,
                    name: order.products?.name || 'Unknown Product',
                    units_sold: 0,
                    revenue: 0
                };
            }
            productSales[productId].units_sold += order.number;
            productSales[productId].revenue += order.total;
        });

        const topSellingProducts = Object.values(productSales)
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5);

        // Calculate additional metrics
        const activeProducts = products.filter(p => p.stock > 0).length;
        const outOfStockProducts = products.filter(p => p.stock === 0).length;
        const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
        const averageProductPrice = totalProducts > 0 ? products.reduce((sum, p) => sum + p.price, 0) / totalProducts : 0;

        const stats = {
            period: period,
            summary: {
                total_products: totalProducts,
                active_products: activeProducts,
                out_of_stock_products: outOfStockProducts,
                total_orders: totalOrders,
                total_revenue: totalRevenue,
                total_products_sold: totalProductsSold,
                average_order_value: Math.round(averageOrderValue * 100) / 100,
                average_product_price: Math.round(averageProductPrice * 100) / 100
            },
            top_selling_products: topSellingProducts.map(product => ({
                ...product,
                revenue: Math.round(product.revenue * 100) / 100
            }))
        };

        return res.json({
            code: 200,
            data: stats
        });

    } catch (error) {
        return res.status(500).json({
            code: 500,
            message: error.message
        });
    }
});


    return router;
};


