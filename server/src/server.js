import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import newsRoutes from './routes/newsRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'KUDI NEWS API is running!',
    version: '1.0.0'
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    application: 'KUDI NEWS'
  });
});

app.use('/api/news', newsRoutes);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`KUDI NEWS server running on port ${PORT}`);
});
