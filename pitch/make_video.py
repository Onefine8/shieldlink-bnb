from PIL import Image, ImageDraw, ImageFont
import os, subprocess, textwrap
D=os.path.dirname(os.path.abspath(__file__))
B="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"; R="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
scenes=[
 ("ShieldLink","Private payment links on BNB Chain\nAnomaPay track - BNB Privacy Hackathon",8),
 ("The problem","Freelancers paid on-chain share a wallet address.\nAnyone can then read their balance and full history.\nPrivacy tools exist - but nobody can tell what they hide.",14),
 ("Create a private link","Name, amount, token, note - generate.\nNo wallet address in the link.\nSharing it exposes nothing.",14),
 ("Privacy X-Ray","Transparent transfer: addresses, amount, history visible.\nPrivacy score 1/10.\nShielded via AnomaPay: amount and parties hidden,\nonly the pool total is public. Score 9/10.",18),
 ("The shielded flow","Mint into the shielded pool.\nPrivate shielded-to-shielded transfer, ZK proof.\nOptional unshield - gas payable in the token you send.",16),
 ("Selective-disclosure receipt","Prove one payment for accounting or a dispute,\nwithout revealing addresses, balances, or history.",14),
 ("ShieldLink","Private payment links for BNB Chain,\nwith privacy you can actually see.\nOnchain privacy, made easy. (Interactive prototype)",10),
]
files=[]
for i,(title,body,dur) in enumerate(scenes):
    img=Image.new("RGB",(1280,720),(11,16,38)); d=ImageDraw.Draw(img)
    d.rectangle([0,0,1280,14],fill=(240,185,11))
    d.text((80,110),title,font=ImageFont.truetype(B,64),fill=(240,185,11))
    y=250
    for line in body.split("\n"):
        d.text((80,y),line,font=ImageFont.truetype(R,38),fill=(235,238,250)); y+=58
    d.text((80,640),"onefine8.github.io/shieldlink-bnb",font=ImageFont.truetype(R,28),fill=(150,160,200))
    p=f"{D}/scene{i}.png"; img.save(p); files.append((p,dur))
with open(f"{D}/list.txt","w") as f:
    for p,dur in files: f.write(f"file '{p}'\nduration {dur}\n")
    f.write(f"file '{files[-1][0]}'\n")
subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i",f"{D}/list.txt","-f","lavfi","-i","anullsrc=r=44100:cl=stereo","-shortest","-c:v","libx264","-pix_fmt","yuv420p","-r","30","-c:a","aac",f"{D}/shieldlink-pitch.mp4"],check=True,capture_output=True)
print("video done", os.path.getsize(f"{D}/shieldlink-pitch.mp4"))
