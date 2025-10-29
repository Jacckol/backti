const mongoose = require('mongoose');
const chalk = require('chalk');

const dbConnection = async () => {
  try {
    await mongoose.connect(process.env.DB_CNN, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log(chalk.bgGreen.black.bold('✅ Base de datos MongoDB conectada'));
  } catch (error) {
    console.log(chalk.bgRed.black.bold('❌ Error al conectarse a la base de datos:'), error.message);
    throw new Error('Error a la hora de iniciar la BD. Ver logs para más detalles.');
  }
};

module.exports = { dbConnection };
