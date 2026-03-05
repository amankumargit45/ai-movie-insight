"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"

export default function Home(){

const [query,setQuery] = useState("")
const [movie,setMovie] = useState<any>(null)

const [summary,setSummary] = useState("")
const [sentiment,setSentiment] = useState("")

const [loading,setLoading] = useState(false)
const [error,setError] = useState("")

const [watchlist,setWatchlist] = useState<any[]>([])

const sciFiMovies = [
{ title:"Interstellar", poster:"https://image.tmdb.org/t/p/w500/rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg"},
{ title:"Inception", poster:"https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg"},
{ title:"The Matrix", poster:"https://image.tmdb.org/t/p/w500/aOIuZAjPaRIE6CMzbazvcHuHXDc.jpg"},
{ title:"Avatar", poster:"https://image.tmdb.org/t/p/w500/kyeqWdyUXW608qlYkRqosgbbJyK.jpg"}
]

const actionMovies = [
{ title:"The Dark Knight", poster:"https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg"},
{ title:"John Wick", poster:"https://image.tmdb.org/t/p/w500/fZPSd91yGE9fCcCe6OoQr6E3Bev.jpg"},
{ title:"Mad Max Fury Road", poster:"https://image.tmdb.org/t/p/w500/8tZYtuWezp8JbcsvHYO0O46tFbo.jpg"},
{ title:"Gladiator", poster:"https://image.tmdb.org/t/p/w500/ty8TGRuvJLPUmAR1H1nRIsgwvim.jpg"}
]

const dramaMovies = [
{ title:"Fight Club", poster:"https://image.tmdb.org/t/p/w500/bptfVGEQuv6vDTIMVCHjJ9Dz8PX.jpg"},
{ title:"Forrest Gump", poster:"https://image.tmdb.org/t/p/w500/saHP97rTPS5eLmrLQEcANmKrsFl.jpg"},
{ title:"Titanic", poster:"https://image.tmdb.org/t/p/w500/9xjZS2rlVxm8SFx8kPC3aIGCOYQ.jpg"},
{ title:"Joker", poster:"https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg"}
]

const getPoster = (poster:string | undefined)=>{
if(!poster || poster==="N/A"){
return "/no-poster.png"
}
return poster
}

useEffect(()=>{

const saved = localStorage.getItem("watchlist")

if(saved){
setWatchlist(JSON.parse(saved))
}

},[])

const addToWatchlist = (movie:any)=>{

const exists = watchlist.find((m)=>m.imdbID === movie.imdbID)

if(exists) return

const updated = [...watchlist,movie]

setWatchlist(updated)

localStorage.setItem("watchlist",JSON.stringify(updated))

}

const removeFromWatchlist = (id:string)=>{

const updated = watchlist.filter((m)=>m.imdbID !== id)

setWatchlist(updated)

localStorage.setItem("watchlist",JSON.stringify(updated))

}

const fetchMovie = async ()=>{

if(!query.trim()){
setError("Enter movie name or IMDb ID")
return
}

setError("")
setMovie(null)

try{

setLoading(true)

let imdbId=""

if(query.startsWith("tt")){
imdbId=query
}else{

const searchRes = await fetch(`/api/search?query=${query}`)
const searchData = await searchRes.json()

if(!searchData){
setError("Movie not found")
return
}

imdbId = searchData.imdbId
}

const movieRes = await fetch(`/api/movie?id=${imdbId}`)
const movieData = await movieRes.json()

setMovie(movieData)

const reviewRes = await fetch(`/api/reviews?title=${movieData.Title}`)
const reviewData = await reviewRes.json()

const reviews = reviewData.reviews?.slice(0,5) || []

const sentimentRes = await fetch("/api/sentiment",{
method:"POST",
headers:{ "Content-Type":"application/json"},
body:JSON.stringify({reviews})
})

const sentimentData = await sentimentRes.json()

setSummary(sentimentData.summary)
setSentiment(sentimentData.sentiment)

}catch(err){

console.error(err)
setError("Something went wrong")

}finally{

setLoading(false)

}

}

return(

<main className="min-h-screen bg-black text-white flex flex-col items-center px-4 py-10">

<div className="w-full max-w-6xl text-center">

<h1 className="text-3xl font-bold text-red-600 mb-10">
🎬 AI-Movie-Insight
</h1>

<div className="flex flex-col items-center gap-4 max-w-lg mx-auto">

<input
value={query}
onChange={(e)=>setQuery(e.target.value)}
placeholder="Search movie name or IMDb ID"
className="w-full px-5 py-3 rounded bg-gray-800 border border-gray-700"
/>

<button
onClick={fetchMovie}
className="bg-red-600 px-6 py-3 rounded"

>

Analyze Movie </button>

</div>

{movie &&(

<motion.div
initial={{opacity:0,y:40}}
animate={{opacity:1,y:0}}
className="mt-10 bg-gray-900 p-6 rounded-lg grid md:grid-cols-2 gap-6"

>

<img
src={getPoster(movie?.Poster)}
alt={movie?.Title}
className="rounded-lg"
/>

<div>

<h2 className="text-2xl font-bold">{movie?.Title}</h2>

<p className="text-gray-400">{movie?.Year}</p>

<p className="mt-4">{movie?.Plot}</p>

<button
onClick={()=>addToWatchlist(movie)}
className="bg-green-600 px-4 py-2 mt-4 rounded"

>

Add to Watchlist </button>

{summary &&(

<div className="mt-6 bg-gray-800 p-4 rounded">

<p>{summary}</p>
<p className="font-bold mt-2">{sentiment}</p>

</div>

)}

</div>

</motion.div>

)}

{watchlist.length>0 &&(

<div className="mt-16">

<h2 className="text-2xl font-bold mb-6">
Your Watchlist
</h2>

<div className="flex justify-center gap-6 flex-wrap">

{watchlist.map((m)=>(

<div key={m.imdbID}>

<img
src={getPoster(m?.Poster)}
alt={m?.Title}
className="w-[150px] rounded-lg"
/>

<button
onClick={()=>removeFromWatchlist(m.imdbID)}
className="text-red-400 text-sm"

>

Remove </button>

</div>
))}

</div>

</div>

)}

<MovieRow title="Top Sci-Fi Movies" movies={sciFiMovies}/>
<MovieRow title="Top Action Movies" movies={actionMovies}/>
<MovieRow title="Top Drama Movies" movies={dramaMovies}/>

</div>

</main>

)

}

function MovieRow({title,movies}:any){

return(

<div className="mt-16 text-center">

<h2 className="text-2xl font-bold mb-6">
{title}
</h2>

<div className="flex justify-center gap-6 flex-wrap">

{movies.map((movie:any,i:number)=>(

<div key={i}>

<img
src={movie.poster}
alt={movie.title}
className="w-[150px] h-[225px] object-cover rounded-lg"
/>

<p className="text-sm mt-2 text-gray-400">
{movie.title}
</p>

</div>

))}

</div>

</div>

)

}
