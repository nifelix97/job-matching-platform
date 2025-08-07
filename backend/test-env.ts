import dotenv from "dotenv"

// Load environment variables
dotenv.config()

console.log("Environment Variables Test:")
console.log("EMAIL_HOST:", process.env.EMAIL_HOST)
console.log("EMAIL_PORT:", process.env.EMAIL_PORT)
console.log("EMAIL_USER:", process.env.EMAIL_USER)
console.log("EMAIL_PASS set:", !!process.env.EMAIL_PASS)
console.log("EMAIL_FROM:", process.env.EMAIL_FROM)

// Show all EMAIL_ environment variables
const emailVars = Object.keys(process.env).filter(key => key.startsWith('EMAIL_'))
console.log("All EMAIL_ vars:", emailVars)

emailVars.forEach(key => {
  console.log(`${key}: ${key.includes('PASS') ? '[HIDDEN]' : process.env[key]}`)
})
