import { NextResponse } from "next/server"

export async function GET(req: Request) {

  try {

    const { searchParams } = new URL(req.url)
    const title = searchParams.get("title")

    if (!title) {
      return NextResponse.json({ reviews: [] })
    }

    const encodedTitle = encodeURIComponent(title)

    // Search movie on TMDB
    const searchRes = await fetch(
      `https://api.themoviedb.org/3/search/movie?query=${encodedTitle}&api_key=${process.env.TMDB_API_KEY}`
    )

    const searchData = await searchRes.json()

    const movieId = searchData.results?.[0]?.id

    if (!movieId) {
      return NextResponse.json({ reviews: [] })
    }

    // Fetch reviews
    const reviewRes = await fetch(
      `https://api.themoviedb.org/3/movie/${movieId}/reviews?api_key=${process.env.TMDB_API_KEY}`
    )

    const reviewData = await reviewRes.json()

    const reviews = reviewData.results?.map((r:any)=>r.content) || []

    return NextResponse.json({ reviews })

  } catch (error) {

    console.error("Reviews API Error:", error)

    return NextResponse.json({ reviews: [] })
  }
}