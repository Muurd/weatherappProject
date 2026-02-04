import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom';
import axios from 'axios'
function Register(){
    const navigate = useNavigate();
    const goLogin = () => {
        navigate('/')
    }
    const [email,setEmail] = useState('');
    const [password,setPassword] = useState('');

    const handleclick = async (e) => {
        e.preventDefault()
        try {
            const response = await axios.post("http://localhost:5000/api/auth/register",{email,password});
            console.log(response.data);
            alert('account has been created!')
        } catch (error) {
            console.log("Error creating your account")
        }
    }
    return (
        <div style={{display:"flex", minHeight:"100vh", justifyContent:"center",alignItems:"center",backgroundColor:"#0d121f",fontFamily: "Trebuchet MS, Helvetica, sans-serif", color: "whitesmoke", letterSpacing: "2px",boxSizing:"border-box"}}>
            <div style={{display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center",backgroundColor:"#080b13",borderColor:"transparent",borderRadius:"12px",padding:"30px"}}>
                <form>
                    <h2 style={{fontSize:"40px"}}>Register</h2>
                    <br></br>
                    <br></br>
                    <label style={{fontSize:"30px"}}>Email </label>
                    <input type='text' placeholder='Enter your email' style={{backgroundColor:"#0c101f",width:"300px",height:"30px",borderColor:"transparent",borderRadius:"12px",padding:"10px",fontSize:"20px",color:"white",outline:"none"}} value={email} onChange={(e)=>{setEmail(e.target.value)}}></input>
                    <br></br>
                    <br></br>
                    <br></br>
                    <label style={{fontSize:"30px"}}>password </label>
                    <input type='password' placeholder='Enter your password' style={{backgroundColor:"#0c101f",width:"300px",height:"30px",borderColor:"transparent",borderRadius:"12px",padding:"10px",fontSize:"20px",color:"whitesmoke",outline:"none"}} value={password} onChange={(e)=>{setPassword(e.target.value)}}></input>
                    <br></br>
                    <br></br>
                    <br></br>
                    <div style={{ backgroundColor: "#1D63DC", padding: "5px", borderRadius: "12px", boxShadow: "0 10px 30px rgba(0, 0, 0, 0.35)", fontWeight: "lighter",width:"90px",textAlign:"center",height:"40px",cursor:"pointer",display:"flex",justifyContent:"center",alignItems:"center" }} onClick={handleclick}>Register</div>
                    <br></br>
                    <p style={{color:"gray",fontSize:"14px",cursor:"pointer"}} onClick={goLogin}>Back to login</p>
                </form>
            </div>
        </div>
    )
}

export default Register;