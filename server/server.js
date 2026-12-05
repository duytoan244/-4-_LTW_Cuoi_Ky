import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './src/config/db.js';
import { verifyToken, requireRole } from './src/middlewares/auth.middleware.js';
import { errorHandler } from './src/middlewares/error.middleware.js';


import authRoutes from './src/routes/auth.routes.js';
import roomRoutes from './src/routes/room.routes.js';
import contractRoutes from './src/routes/contract.routes.js';
import invoiceRoutes from './src/routes/invoice.routes.js';
import repairRoutes from './src/routes/repair.routes.js';


import { getTenants } from './src/controllers/user.controller.js';

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());


app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/contracts', contractRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/repairs', repairRoutes);




app.get('/api/users/tenants', verifyToken, requireRole('landlord'), getTenants);


app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
// trigger render deploy