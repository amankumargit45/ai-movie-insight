import { NextResponse } from "next/server"

export async function GET(req: Request) {

  try {

    const { searchParams } = new URL(req.url)

    const title = searchParams.get("title") || ""

    if (!title) {
      return NextResponse.json([])
    }

    const searchRes = await fetch(
      `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(title)}&api_key=${process.env.TMDB_API_KEY}`
    )

    if (!searchRes.ok) {
      return NextResponse.json([])
    }

    const searchData = await searchRes.json()

    const movieId = searchData.results?.[0]?.id

    if (!movieId) {
      return NextResponse.json([])
    }

    const recRes = await fetch(
      `https://api.themoviedb.org/3/movie/${movieId}/recommendations?api_key=${process.env.TMDB_API_KEY}`
    )

    if (!recRes.ok) {
      return NextResponse.json([])
    }

    const recData = await recRes.json()

    return NextResponse.json(recData.results || [])

  } catch (err) {

    console.error("Recommendation API error:", err)

    return NextResponse.json([])

  }

}