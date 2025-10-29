module.exports = {
  SEED: 'este-es-un-seed-dificil',
  
  email: "jobandcare@gmail.com",
  password: "pklsxyryethdbfex",

  transporter: {
    host: "smtp.gmail.com",
    port: 465,
    secure: true, // true para puerto 465
    auth: {
      user: 'jobandcare@gmail.com',
      pass: 'pklsxyryethdbfex'
    },
    tls: {
      rejectUnauthorized: false // ✅ cambia a false
    }
  }
}
