import express from "express"
import cors from 'cors'
import 'dotenv/config'
import  connectToDB  from "./config/db.js";
import userRouter from "./routes/user.routes.js";
import Resume from "./models/resume.js";
import resumeRouter from "./routes/resume.routes.js";
import aiRouter from "./routes/ai.routes.js";

const app=express();
const PORT=process.env.PORT||3000;


app.use(cors())
app.use(express.json());


app.get('/',(req,res)=>res.send("Server is live..."))

app.use('/api/users',userRouter)

app.use('/api/resumes',resumeRouter)

app.use('/api/ai',aiRouter)


await connectToDB()



app.listen(PORT,()=>{
    console.log(`Server is running on ${PORT}`)
})