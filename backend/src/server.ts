
import 'dotenv/config';
import app from './app';
import
//const PORT = Number(process.env.PORT) || 5000;
getJwtSecret();

const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
