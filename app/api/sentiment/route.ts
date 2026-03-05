import { NextResponse } from "next/server"

/*
Simple rule-based sentiment analysis
This version removes OpenAI/Groq dependency
so the project runs without any API key
*/

export async function POST(req: Request){

try{

const { reviews } = await req.json()

if(!reviews || reviews.length === 0){
return NextResponse.json({
summary: "No reviews available",
sentiment: "Neutral"
})
}

/* Positive & Negative word lists */

const positiveWords = [
"great","amazing","excellent","good","masterpiece",
"awesome","fantastic","brilliant","love","wonderful"
]

const negativeWords = [
"bad","terrible","boring","awful","worst",
"poor","waste","disappointing","slow","hate"
]

let score = 0

reviews.forEach((review:string)=>{

const text = review.toLowerCase()

positiveWords.forEach(word=>{
if(text.includes(word)) score++
})

negativeWords.forEach(word=>{
if(text.includes(word)) score--
})

})

let sentiment = "Mixed"

if(score > 2){
sentiment = "Positive"
}else if(score < -2){
sentiment = "Negative"
}

const summary =
"Sentiment is calculated using keyword analysis from audience reviews."

return NextResponse.json({
summary,
sentiment
})

}catch(error){

console.error("Sentiment Error:",error)

return NextResponse.json({
summary:"Sentiment analysis failed",
sentiment:"Unknown"
})

}

}
