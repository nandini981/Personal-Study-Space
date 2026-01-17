export default async function handler(req, res) {
  const { playlistId } = req.query;

  if (!playlistId) {
    return res.status(400).json({ error: "Missing playlistId" });
  }

  const API_KEY = process.env.YOUTUBE_API_KEY;
  let videos = [];
  let pageToken = "";

  try {
    do {
      const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=${playlistId}&key=${API_KEY}${pageToken ? `&pageToken=${pageToken}` : ""}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.error) {
        return res.status(500).json(data.error);
      }

      data.items.forEach(item => {
        videos.push({
          title: item.snippet.title,
          videoId: item.snippet.resourceId.videoId
        });
      });

      pageToken = data.nextPageToken || "";
    } while (pageToken);

    res.status(200).json(videos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
