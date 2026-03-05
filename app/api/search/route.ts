import { NextResponse } from "next/server"

export async function GET(req: Request) {

  try {

    const { searchParams } = new URL(req.url)

    const query = searchParams.get("query")

    if (!query) return NextResponse.json(null)

    const res = await fetch(
      `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(query)}&api_key=${process.env.TMDB_API_KEY}`
    )

    const data = await res.json()

    const results = data.results || []

    if (results.length === 0) {
      return NextResponse.json(null)
    }

    // pick best match
    const movie = results[0]

    const external = await fetch(
      `https://api.themoviedb.org/3/movie/${movie.id}/external_ids?api_key=${process.env.TMDB_API_KEY}`
    )

    const externalData = await external.json()

    return NextResponse.json({
      imdbId: externalData.imdb_id,
      title: movie.title
    })

  } catch (err) {

    console.error("Search API error", err)

    return NextResponse.json(null)

  }

}