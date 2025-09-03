export function errorHandler(err,req,res,next){
    console.log(err)
    const status = err.status || 500;
    res.status(status).json({success:false,message:err.message || "Internal Server error"})
    
}