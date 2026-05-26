import { useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { parseEther, formatEther } from "viem";
const ADDR = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`;
const ACCENT = "#22c55e";
const ABI = [
  { name:"stake", type:"function", stateMutability:"payable", inputs:[], outputs:[] },
  { name:"unstake", type:"function", stateMutability:"nonpayable", inputs:[{name:"amount",type:"uint256"}], outputs:[] },
  { name:"claimRewards", type:"function", stateMutability:"nonpayable", inputs:[], outputs:[] },
  { name:"fund", type:"function", stateMutability:"payable", inputs:[], outputs:[] },
  { name:"staked", type:"function", stateMutability:"view", inputs:[{name:"user",type:"address"}], outputs:[{type:"uint256"}] },
  { name:"pendingRewards", type:"function", stateMutability:"view", inputs:[{name:"user",type:"address"}], outputs:[{type:"uint256"}] },
  { name:"totalStaked", type:"function", stateMutability:"view", inputs:[], outputs:[{type:"uint256"}] },
  { name:"rewardRate", type:"function", stateMutability:"view", inputs:[], outputs:[{type:"uint256"}] },
] as const;
const s: Record<string, React.CSSProperties> = {
  page:{minHeight:"100vh",background:"#080b14",color:"#e2e8f0",fontFamily:"Inter,sans-serif",padding:"24px"},
  header:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:32},
  title:{fontSize:24,fontWeight:700,color:ACCENT},
  card:{background:"#111827",borderRadius:12,padding:20,marginBottom:16,border:"1px solid #1e2533"},
  label:{display:"block",fontSize:13,color:"#94a3b8",marginBottom:6},
  input:{width:"100%",background:"#1e2533",border:"1px solid #374151",borderRadius:8,padding:"10px 14px",color:"#e2e8f0",fontSize:14,boxSizing:"border-box" as const,marginBottom:14},
  btn:(c:string)=>({background:c,color:"#000",border:"none",borderRadius:8,padding:"10px 18px",fontWeight:700,cursor:"pointer",fontSize:14,marginRight:8}),
  stat:{background:"#1e2533",borderRadius:8,padding:14,flex:1,textAlign:"center" as const},
};
export default function App(){
  const {isConnected,address}=useAccount();
  const [stakeAmt,setStakeAmt]=useState("0.01");
  const [unstakeAmt,setUnstakeAmt]=useState("0.01");
  const addr=address??("0x0" as `0x${string}`);
  const {data:myStaked}=useReadContract({address:ADDR,abi:ABI,functionName:"staked",args:[addr]});
  const {data:myRewards}=useReadContract({address:ADDR,abi:ABI,functionName:"pendingRewards",args:[addr]});
  const {data:total}=useReadContract({address:ADDR,abi:ABI,functionName:"totalStaked"});
  const {writeContract,data:hash,isPending}=useWriteContract();
  const {isLoading}=useWaitForTransactionReceipt({hash});
  const busy=isPending||isLoading;
  return(<div style={s.page}>
    <div style={s.header}><div><div style={s.title}>🌾 ZeroFarm</div><div style={{fontSize:13,color:"#64748b"}}>ETH yield farming</div></div><ConnectButton/></div>
    {!isConnected?<div style={{textAlign:"center",padding:60,color:"#64748b"}}>Connect wallet to farm</div>:(
    <><div style={{display:"flex",gap:12,marginBottom:20}}>
      <div style={s.stat}><div style={{fontSize:12,color:"#64748b"}}>My Staked</div><div style={{fontWeight:700,color:ACCENT,fontSize:18}}>{myStaked?formatEther(myStaked as bigint):"0"} ETH</div></div>
      <div style={s.stat}><div style={{fontSize:12,color:"#64748b"}}>Pending Rewards</div><div style={{fontWeight:700,color:"#4ade80",fontSize:18}}>{myRewards?formatEther(myRewards as bigint):"0"} ETH</div></div>
      <div style={s.stat}><div style={{fontSize:12,color:"#64748b"}}>Total Staked</div><div style={{fontWeight:700,fontSize:18}}>{total?formatEther(total as bigint):"0"} ETH</div></div>
    </div>
    <div style={s.card}>
      <div style={{fontWeight:700,marginBottom:14}}>Stake ETH</div>
      <label style={s.label}>Amount (ETH)</label><input type="number" style={s.input} value={stakeAmt} onChange={e=>setStakeAmt(e.target.value)} step="0.001"/>
      <button style={s.btn(ACCENT)} disabled={busy} onClick={()=>writeContract({address:ADDR,abi:ABI,functionName:"stake",value:parseEther(stakeAmt||"0")})}>{busy?"...":"Stake 🌾"}</button>
    </div>
    <div style={s.card}>
      <div style={{fontWeight:700,marginBottom:14}}>Unstake</div>
      <label style={s.label}>Amount (ETH)</label><input type="number" style={s.input} value={unstakeAmt} onChange={e=>setUnstakeAmt(e.target.value)} step="0.001"/>
      <button style={s.btn("#f97316")} disabled={busy} onClick={()=>writeContract({address:ADDR,abi:ABI,functionName:"unstake",args:[parseEther(unstakeAmt||"0")]})}>{busy?"...":"Unstake"}</button>
      <button style={s.btn("#4ade80")} disabled={busy} onClick={()=>writeContract({address:ADDR,abi:ABI,functionName:"claimRewards"})}>{busy?"...":"Claim Rewards"}</button>
    </div>
    </>)}
  </div>);
}