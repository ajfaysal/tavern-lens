#!/bin/bash
# Assemble the Tavern Lens demo video from the raw Xvfb recording,
# narration segments and stills. All inputs verified real (see DEMO_SCRIPT.md).
set -e
cd /home/hatch/workspace/hackathons/gnome-tavern/video
RAW=/tmp/tavern-raw.mkv
V=libx264
FPS=25

# freeze frame for the tail of shot 2 (leaderboard hold)
ffmpeg -hide_banner -loglevel error -y -ss 19.5 -i $RAW -frames:v 1 freeze2.png

zoompan() { # $1=png $2=dur $3=out
  ffmpeg -hide_banner -loglevel error -y -loop 1 -framerate $FPS -i "$1" \
    -vf "zoompan=z='1+0.00012*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1920x1080:fps=$FPS,format=yuv420p" \
    -t "$2" -an -c:v $V -preset medium -crf 20 -r $FPS "$3"
}
rawclip() { # $1=start $2=dur $3=tpad $4=out
  local total
  total=$(python3 -c "print($2 + $3)")
  ffmpeg -hide_banner -loglevel error -y -ss "$1" -i $RAW -t "$total" \
    -vf "tpad=stop_duration=$3:stop_mode=clone,format=yuv420p" \
    -an -c:v $V -preset medium -crf 20 -r $FPS "$4"
}

zoompan title.png 9.63  seg1.mp4
rawclip  9.5  10.70 0     seg2a.mp4
zoompan  freeze2.png 4.93 seg2b.mp4
rawclip  23.0 6.40  1.31  seg3a.mp4
rawclip  29.5 4.40  0.35  seg3b.mp4
rawclip  41.5  11.48 0.35  seg4.mp4
zoompan  test.png 3.50  seg5a.mp4
zoompan  tx.png   6.45  seg5b.mp4
zoompan  end.png  4.68  seg6.mp4

printf "file 'seg1.mp4'\nfile 'seg2a.mp4'\nfile 'seg2b.mp4'\nfile 'seg3a.mp4'\nfile 'seg3b.mp4'\nfile 'seg4.mp4'\nfile 'seg5a.mp4'\nfile 'seg5b.mp4'\nfile 'seg6.mp4'\n" > vlist.txt
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i vlist.txt -c copy video-only.mp4

# full narration: segments joined with 0.35s silence between them
ffmpeg -hide_banner -loglevel error -y -i s1-title.mp3 -i s2-board.mp3 -i s3a-lookup.mp3 \
  -i s3b-result.mp3 -i s4-write.mp3 -i s5-tests.mp3 -i s6-end.mp3 \
  -filter_complex "\
[0:a]aresample=44100[a0];[1:a]aresample=44100[a1];[2:a]aresample=44100[a2];\
[3:a]aresample=44100[a3];[4:a]aresample=44100[a4];[5:a]aresample=44100[a5];[6:a]aresample=44100[a6];\
anullsrc=r=44100:cl=stereo:d=0.35[sil];\
[a0][sil][a1][sil][a2][sil][a3][sil][a4][sil][a5][sil][a6]concat=n=13:v=0:a=1[out]" \
  -map "[out]" -c:a libmp3lame -b:a 128k narration-full.mp3

cp narration-full.mp3 ../narration.mp3

# final: captions + source labels burned in, H.264 + AAC
ffmpeg -hide_banner -loglevel error -y -i video-only.mp4 -i narration-full.mp3 \
  -vf "ass=captions.ass,\
drawtext=text='LOCAL DEVNET':fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:fontsize=28:fontcolor=0xF5B041:borderw=2:bordercolor=black:box=1:boxcolor=0x80000000:boxborderw=12:x=w-tw-30:y=110:enable='between(t,9.63,25.26)+between(t,49.55,59.50)',\
drawtext=text='LOCAL DEVNET':fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:fontsize=28:fontcolor=0xF5B041:borderw=2:bordercolor=black:box=1:boxcolor=0x80000000:boxborderw=12:x=w-tw-30:y=170:enable='between(t,37.72,49.55)',\
drawtext=text='LIVE ONYX TESTNET':fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:fontsize=28:fontcolor=0xF5B041:borderw=2:bordercolor=black:box=1:boxcolor=0x80000000:boxborderw=12:x=w-tw-30:y=110:enable='between(t,25.26,37.72)'" \
  -c:v $V -preset medium -crf 20 -pix_fmt yuv420p -r $FPS \
  -c:a aac -b:a 128k -ar 44100 -ac 2 -movflags +faststart -shortest ../demo-video.mp4

ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height -of default=nw=1 ../demo-video.mp4
echo "build done"
