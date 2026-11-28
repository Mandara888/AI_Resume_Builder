import mongoose from "mongoose";
import bcrypt from "bcrypt"

const userSchema=new mongoose.Schema({

    fullname:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true,
    },
    password:{
     
        type:String,
    }
},
    {
        timestamps:true
    }

)

userSchema.methods.comparePassword=function(password){
    return bcrypt.compareSync(password,this.password)
}
const User=mongoose.model("User",userSchema)

export default User;