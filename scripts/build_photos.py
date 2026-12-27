#!/usr/bin/env python3
"""Match shop products to freely licensed photos -> assets/js/photos.js + photo-credits.html

Every photo below was looked at by eye before it was listed. Run after adding a line:
    python3 scripts/build_photos.py && node scripts/build_pages.js
Rules are tried top to bottom on the ledger name (data/products.json); the first match wins.
A photo uploaded in admin always replaces these on the live store.
"""
import json, re, html, collections, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
F, B, O = "openfoodfacts", "openbeautyfacts", "openproductsfacts"
def off(host, path):  # "890/123/456/7890~en.3"
    return dict(u=f"https://images.{host}.org/images/products/{path.replace('~','/front_')}.400.jpg",
                c=f"https://world.{host}.org/product/{path.split('~')[0].replace('/','')}", by="Open Food Facts contributors", l="CC BY-SA 3.0")
def wiki(path, by, lic):
    name = path.split("/")[-1]
    return dict(u=f"https://thumb.wikimedia.org/wikipedia/commons/thumb/{path}/500px-{name}", c=f"https://commons.wikimedia.org/wiki/File:{name}", by=by, l=lic)

R = [
# ---- brand packs
(r"^AACHI .*GARAM", off(F,"890/602/112/1170~en.3")),
(r"^MANJATHOOL SAKTHI", off(F,"890/600/208/0014~en.3")),
(r"^AJINO|AJINO 1/2|^TASTEWIN", None),
(r"^TATA SALT", off(F,"890/404/390/1015~en.34")), (r"^PARRY SUGAR(?!.*25KG)", off(F,"890/600/901/1004~en.3")),
(r"^EVEREST CHAT", off(F,"890/178/606/1006~fr.3")), (r"^EVEREST DRY MANGO|^DRY MANGO POWDER 100G", off(F,"890/178/627/0507~en.6")),
(r"^KASTHURI METHI", off(F,"890/178/628/0100~en.10")),
(r"^GOOD ?DAY BUT", off(F,"890/106/309/2822~en.4")), (r"^GOOD DAY CASH|^GOOD CASH", off(F,"890/106/315/1321~fr.3")),
(r"^MARIE JEERA", None), (r"^MARIE", off(F,"890/106/316/2464~en.10")),
(r"50-50 10RS MASKA", off(F,"890/106/301/7481~en.4")), (r"POTAZOS", off(F,"890/106/301/7580~en.5")), (r"^50[ -]50 (CHEESE|ALL)", None), (r"^50-50", off(F,"890/106/301/6613~en.14")),
(r"^NUTRI ", off(F,"890/106/314/2022~en.4")), (r"^BOURBAN", off(F,"890/106/313/9329~en.14")), (r"^ITC BOURBON", off(F,"890/172/513/3979~en.7")),
(r"^TIG(ER)? KRUNCH", off(F,"890/106/315/5619~en.6")), (r"^JIM JAM", off(F,"890/106/302/9323~en.3")), (r"^RUSK BRITA", off(F,"890/106/332/5357~en.4")),
(r"^LITTLE HEARTS", off(F,"890/106/301/9287~en.3")), (r"^TREAT WAFER", off(F,"890/106/303/2958~en.4")), (r"^MOMS MAGIC", off(F,"890/172/501/9341~en.4")),
(r"^HIDE&SEEK", off(F,"890/171/911/7213~fr.15")), (r"^PARLE ?G", off(F,"890/171/910/1038~en.20")), (r"^HAPPY ?HAPPY", off(F,"890/171/912/9988~en.14")),
(r"^LAYS BLUE|^LAYS 10RS|^LAYS ASSORTED", off(F,"890/149/150/3020~en.35")), (r"^LAYS GREEN", off(F,"890/149/110/1813~en.40")), (r"^LAYS YELLOW", off(F,"890/149/110/1837~en.26")), (r"^LAYS RED", off(F,"890/149/150/3044~en.3")),
(r"^KURKURE GREEN", off(F,"890/149/110/3046~en.8")), (r"^KURKURE ORANGE", off(F,"890/149/110/0519~en.48")), (r"^LAYS MINT", None),
(r"^LION HONEY", off(F,"890/600/672/0343~en.4")), (r"^KIMIA", off(F,"890/610/547/0095~en.17")), (r"^GULAB JAMUN GRB", off(F,"890/601/036/9675~en.4")),
(r"^GHEE G\.R\.B", off(F,"890/601/036/0115~en.3")),
(r"^FIVESTAR", off(F,"890/123/302/0273~en.5")), (r"^CADBURY SHOTS", off(F,"890/123/302/8637~en.10")), 
(r"^KITKAT", off(F,"890/105/886/8036~en.5")), (r"^MUNCH", off(F,"890/105/890/5588~en.3")), (r"^MILKY BAR", off(F,"890/105/887/5577~en.8")),
(r"^MAG+I+E+", off(F,"890/105/890/1580~en.9")), (r"^YIP+E+", off(F,"890/172/500/5917~en.12")), (r"^TOP RAMEN", off(F,"890/101/400/0395~en.4")),
(r"^MOTHER HORLICKS", off(F,"890/103/096/0468~en.14")), (r"^HORLICKS", off(F,"890/103/097/9903~en.3")),
(r"^BOOST (200|500)G JAR", off(F,"890/103/081/7182~en.9")), (r"^BOOST", off(F,"890/910/601/8327~en.23")), (r"^COMPLAN", off(F,"890/154/831/0311~en.3")),
(r"^BRU ", off(F,"890/103/047/8673~en.4")), (r"^SAMEYA NARASUS", off(F,"890/600/566/6581~en.13")), (r"^SUNRISE", off(F,"890/105/889/5322~en.5")),
(r"^CHAKRA", off(F,"890/105/202/0706~en.4")), (r"^TAJ ?MAHAL", off(F,"890/103/065/8761~en.10")), (r"^AVT PREMIUM", off(F,"890/204/211/1077~en.5")), (r"^AVT", off(F,"890/204/230/0501~en.3")),
(r"^WAGH", off(F,"890/174/700/1546~en.13")), (r"^RIPPLE", off(F,"890/603/326/1215~en.3")),
(r"^COKE", off(F,"890/176/401/2914~en.29")), (r"^SPRITE", off(F,"890/176/403/2912~en.48")), (r"^FANTA", off(F,"890/176/402/2906~en.10")), (r"^LIMCA", off(F,"890/176/405/2910~en.24")),
(r"^MAAZA (42|75)", None), (r"^MAAZA", None), (r"^FROOTI 1", off(F,"890/257/910/3170~en.69")), (r"^FIZZ", off(F,"890/257/913/1005~en.10")),
(r"^PEPSI", off(F,"890/208/010/4048~en.3")), (r"^MIRANDA", off(F,"890/208/020/4021~en.4")), (r"^7UP", off(F,"890/208/000/2290~en.12")),
(r"^KINLEY", off(F,"890/176/407/2277~fr.4")), (r"^LEHAR", off(F,"890/208/070/4057~en.33")), (r"^AQUAFINA", off(F,"890/208/050/4046~en.21")), (r"^TANG", None),
(r"^IDHAYAM", off(F,"890/400/180/0237~fr.40")), (r"^VVD (120RS|500ML)", off(F,"890/600/951/2624~en.3")), (r"^DALDA", off(F,"890/601/464/0053~en.5")),
(r"^PARA JASMINE", off(B,"890/108/807/6104~en.20")), (r"^PARA AYUR", None), (r"^PARA ", off(F,"890/108/810/2872~en.5")),
(r"^AASHIR", off(F,"890/172/512/1136~en.3")), (r"^MILKMAID", off(F,"890/105/890/3959~en.5")),
(r"^ALPENL", off(F,"890/139/301/9360~en.3")), (r"^MENTOS", off(F,"890/139/301/7908~en.3")), (r"^CENTER FRESH", off(F,"890/139/301/9049~en.4")), (r"^HAPPY DENT WHITE", off(F,"890/139/301/8943~en.16")),
(r"^BOOMER", off(F,"890/243/304/0207~en.5")), (r"^POLO", off(F,"890/105/800/1600~en.7")), (r"^PULSE MANGO$", off(F,"890/434/050/3288~en.4")),
(r"^NABATI STRAW", off(F,"890/800/867/4846~en.14")), (r"^NABATI CHEESE", off(F,"890/615/975/1089~en.3")),
(r"^LOTTIE CHOCO PIE", off(F,"890/112/300/5380~en.11")), (r"^KISSAN", off(F,"890/103/092/1667~en.39")), (r"^CHOCOLUSH", off(F,"890/106/316/0088~en.3")), (r"^JUST JELLY$", off(F,"890/139/301/8523~en.4")),
(r"^DEL MONTO", off(F,"890/124/600/2075~en.3")), (r"^CHOCOS (5RS|KWAL)", off(F,"890/149/901/0704~en.27")), (r"^GLUCOSE", None),
(r"^UNIBIC CHOCO KISS", off(F,"890/600/907/0445~en.4")),
# ---- personal & home care
(r"^DETTOL GREEN", None), (r"^LUX( ?\( ?R| ROSE)", off(B,"890/103/065/3926~en.4")), (r"^LUX", off(B,"890/103/094/8237~en.19")), (r"^HAMAM", off(B,"890/910/605/9160~en.5")), (r"^LIFEBOUY", off(B,"890/103/097/1419~en.4")),
(r"^DOVE SOAP", off(B,"890/103/079/5589~en.11")), (r"^DOVE", off(B,"890/103/099/6146~en.11")), (r"^PEARS GREEN", off(B,"890/103/087/1030~en.6")), (r"^PEARS GOLD", off(B,"890/103/076/6947~en.12")),
(r"^SANTOOR", off(B,"890/139/900/5442~en.5")), (r"^MYSORE[ .]SAN", off(B,"890/128/710/0013~en.20")), (r"^MEDIMIX", off(B,"890/605/753/3336~en.3")),
(r"^HIM ?\.? ?BABY POW", off(B,"890/113/851/3153~en.17")), (r"^HIMALAYA BABY SH", off(B,"890/113/851/1449~en.3")), (r"^HIMALAYA SHAMPOO|^HIM\. SHAMPOO", off(B,"890/113/800/2428~en.3")), (r"^HIM\. PASTE", off(B,"890/113/882/5614~en.10")),
(r"^COL SALT", off(B,"890/131/400/9081~en.14")), (r"^CL[O0]SE UP", off(B,"890/607/314/8040~en.3")), (r"^PEPSOD", off(B,"890/103/097/0351~en.15")),
(r"^CLINIC", off(B,"890/103/093/7163~en.8")), (r"^SUNSILK", off(B,"890/910/602/3772~en.3")), (r"^FAIR&LOVELY SOAP", None), (r"^FAIR&LOVELY|^FAR&LOV", off(B,"890/103/094/2693~en.3")),
(r"^PONDS (POW|100G|50G)", off(B,"890/103/086/9013~en.4")), (r"^NYCIL", off(B,"890/154/200/1437~en.3")), (r"^VATIKA", off(B,"890/120/703/8457~en.10")), (r"^DABUR", off(B,"890/120/702/7253~en.18")),
(r"^JOHNSON", off(B,"890/101/211/6913~en.3")), (r"^MOOV", off(B,"890/117/710/4008~en.10")), (r"^ZANDU", off(B,"890/124/870/1488~en.8")), (r"^MEERA ONION", off(B,"890/297/902/9025~en.11")), (r"^VASMOL", off(B,"890/124/757/3277~en.5")),
(r"^SURF QUICK", off(O,"890/910/600/6478~en.7")), (r"^SURF (EASY|POW)", off(O,"890/910/602/6346~en.8")), (r"^SURF LIQ TOP", off(O,"890/910/605/1096~en.7")), (r"^SURF LIQ +FRONT +10RS", None),
(r"^RIN LIQUID", off(O,"890/103/077/0876~en.3")), (r"^VIM GEL", off(O,"890/910/601/7993~en.3")), (r"^HARPIC (46|BIG)", off(O,"890/139/615/2002~en.21")), (r"^LIZOL (YELLOW|500|49)", off(O,"890/139/611/8206~en.3")),
(r"^COMFORT (4RS|BOT)", off(O,"890/103/093/0942~en.5")), (r"^HIT RED", off(O,"890/115/702/5071~en.11")), (r"^ODONIL", off(O,"890/120/704/2447~en.3")), (r"^FEVICOL", off(O,"890/186/063/0432~en.14")),
# ---- loose goods (Wikimedia Commons)
(r"^PACHAPAYIR|^MULLU PACHAI", wiki("f/f2/Sa_green_gram.jpg","Sanjay Acharya","CC BY-SA 3.0")), (r"^PAITHA PARUPU|^BASMATHI PAZ", wiki("2/2a/Moong_Dal.jpg","Sudeshna Banerjee","CC BY-SA 3.0")),
(r"^PATTANI MANJAL", wiki("b/b7/Raw_%28dried%29_yellow_peas.jpg","Billjones94","CC BY-SA 4.0")), (r"^KOLLU", wiki("6/64/Sa-horsegram.jpg","Sanjay Acharya","CC BY-SA 3.0")), (r"^VELLA KAARMANI", wiki("c/c5/Black-eyed-pea.jpg","Sanjay Acharya","CC BY-SA 3.0")),
(r"^MANILAPAYIR", wiki("0/0a/Macro_raw_peanuts_texture.jpg","Undeka 11","CC BY-SA 4.0")), (r"^KARUPU ULUNDHU", wiki("6/6f/Black_gram.jpg","Sanjay Acharya","CC BY-SA 3.0")),
(r"^TOOR DHALL", dict(u="assets/img/categories/dal-pulses.jpg",c="",by="",l="")),
(r"^WHITE PEPPER", wiki("4/42/White_peppercorns.jpg","Fumikas Sagisavas","CC0")), (r"^(MILAGU( 250G| 50G.*| 5RS)?|MILLAGU KG.*)$", wiki("c/ca/Black_Peppercorns_%284422070187%29.jpg","Ryan Snyder","CC BY 2.0")),
(r"^(JEERAGAM KG|SEERAGAM)", wiki("c/cb/Dried_cumin_seeds.jpg","Fumikas Sagisavas","CC0")), (r"^(PERU JEERAGAM KG|PER JEERAGAM|SOAMBU 5RS)", wiki("5/57/Fennel_Seeds_-_Kolkata_2011-11-15_7057.JPG","Biswarup Ganguly","CC BY 3.0")),
(r"^KADUGU( 50G.*)?$", wiki("1/1c/Black_mustard_seeds_%28closeup%29.jpg","Sanjay Acharya","CC BY-SA 3.0")), (r"^VENDH", wiki("1/16/Fenugreek_Seeds_01.jpg","சந்திரகலா","CC BY-SA 4.0")), (r"^MALLI DHANIYA", wiki("8/86/Coriander_Seeds.jpg","Sanjay Acharya","CC BY-SA 4.0")),
(r"^ELAKKA", wiki("6/69/Cardamom_pods_-_Green_BNC.jpg","Prathyush Thomas","GFDL 1.2")), (r"^KRAAMBU", wiki("9/90/2023_Go%C5%BAdziki.jpg","Jacek Halicki","CC BY-SA 4.0")), (r"^PATTAI KG", wiki("e/ee/Canelle_Cinnamomum_burmanni_Luc_Viatour.jpg","Luc Viatour","CC BY-SA 3.0")),
(r"^(KAANJAMILAGA|GUNDU MILL)", wiki("f/ff/Dried_chillies_4.jpg","Richard Mortel","CC BY 2.0")), (r"^ANNATCHI POO", wiki("2/2f/Dried_Star_Anise_Fruit_Seeds.jpg","Sanjay Acharya","CC BY-SA 4.0")),
(r"^(ELLU VELLA|VELLA ELLU)", wiki("8/86/Sesame_seeds2.jpg","Tiia Monto","CC BY-SA 3.0")), (r"^(ELLU KARUPU|KARUPU ELLU)", wiki("d/dd/Black_sesame_seeds.jpg","পাপৰি বৰা","CC BY-SA 4.0")), (r"^PULI \[NO", wiki("4/48/Tamarind_fruit_pulp_at_Nizampet.jpg","Adityamadhav83","CC BY-SA 3.0")),
(r"^(CASHEW|MUNDHIRI 5RS|MUNDIRI)", wiki("f/f8/Cashew_nuts_in_West_Bengal_of_India.jpg","Billjones94","CC BY-SA 4.0")), (r"^BADAM KG", wiki("3/37/Almonds_-_in_shell%2C_shell_cracked_open%2C_shelled%2C_blanched.jpg","Ivar Leidus","CC BY-SA 4.0")),
(r"^(SUGAR( .*)?|PARRY SUGAR 25KG)$", wiki("0/05/Sugar_White.jpg","Donovan Govan","CC BY-SA 3.0")), (r"^VELLAM$", wiki("5/54/A_Jaggery.JPG","Thamizhpparithi Maari","CC BY-SA 3.0")),
(r"^RAVA ", wiki("c/c6/Sa_semolina_far.jpg","Sanjay Acharya","CC BY-SA 3.0")), (r"^JAVARISI (100G|NYLON)", wiki("0/00/Guangxi_big_sago.jpg","Fumikas Sagisavas","CC0")), (r"^(MAIDA|NANDHI 1/2 MAIDA)", wiki("6/64/All-Purpose_Flour_%284107895947%29.jpg","Veganbaking.net","CC BY-SA 2.0")),
(r"^(RICE POW|ARISI MAVU)", wiki("5/51/Rice_flour_2.jpg","경빈마마","CC BY 2.0 KR")), (r"^(KADALA MAVU|KADALAI MAVU)", wiki("5/5e/Gram_flour_AvL.jpg","AlexanderVanLoon","CC BY-SA 3.0")),
(r"^(UNITY BASU|BASUMATHI|I\.GATE)", wiki("f/f8/Basmati_Rice_India%2C_raw.jpg","cookbookman17","CC BY 2.0")), (r"^(24 KARAT RICE|MAYURI|PACHARI?A?SI|IDISAL|PUZUNGAL|ZEERAGA)", dict(u="assets/img/categories/rice-atta.jpg",c="",by="",l="")),
(r"^(MULLU MURUKKU|KAVIYA MURUKU)", wiki("7/7b/A_Traditional_Tamil_Snack_Murukku.jpg","Thamizhpparithi Maari","CC BY-SA 3.0")), (r"^MIXTURE 1KG", wiki("e/e2/South_Indian_Mixture.jpg","Sannidhishetty","CC BY-SA 4.0")), (r"^(BANANA CHIPS|NENDHARAM)", wiki("9/9e/Kerala_banana_chips_Upperi_varuthath.jpg","Ramesh NG","CC BY-SA 2.0")),
(r"^POONDU BIG", wiki("9/9a/Garlic_bulbs_and_cloves.jpg","Ivar Leidus","CC BY-SA 4.0")), (r"^AVUL", wiki("8/80/Poha.jpg","Sanjay Acharya","CC BY-SA 3.0")),
# ---- added 27 Dec 2026
(r"^SURF SOAP", off(O,"890/910/604/0670~en.5")), (r"^SURF LIQ +FRONT (1L|500ML)", off(O,"890/910/605/1102~en.5")), (r"^M SEAL", off(O,"890/186/002/0097~en.3")), (r"^DURACELL BATTERY AAA", off(O,"500/039/408/3912~en.5")),
(r"^GOKUL POWDER", off(B,"890/601/452/0706~en.6")), (r"^PAMPERS XL", off(O,"498/717/616/4155~en.5")),
(r"^VELLA ULUNDHU", wiki("9/9f/White_lentil.jpg","Sanjay Acharya","CC BY-SA 3.0")), (r"^PACHA PATTANI", wiki("6/6e/Dried_Green_Peas.jpg","Gaurav Dhwaj Khadka","CC BY-SA 4.0")), (r"^BRINJU ELLAI", wiki("3/37/Indian_bay_leaf_-_tejpatta_-_indisches_Lorbeerblatt.jpg","Sonja Pauen","Public domain")),
(r"^KOMBU MANJAL", wiki("0/09/Dried_Waigaon_Turmeric_fingers.jpg","Shobha Tai Gaydhane","CC0")), (r"^SABJA SEEDS", wiki("5/5a/Basilseeds.jpg","Badagnani","CC BY 3.0")), (r"^BLACK SALT", wiki("d/d6/Black_Salt_%28crystals%29.jpg","Sushant savla","CC BY-SA 4.0")),
(r"^SALT PISTA", wiki("f/f4/Salted_Pistachio.jpg","Mervat Salman","CC BY-SA 4.0")), (r"^BLACK GRAPES", wiki("1/1c/BLACK_RAISINS.jpg","Ranjithkumar Murugesan","CC0")), (r"^(THRATCHAI 5RS|THRACHAI YELLOW)", wiki("c/cb/Golden_Jumbo_Raisins.jpg","Vassia Atanassova","CC BY-SA 4.0")),
(r"^CHINNA KAA?RASA?EV", wiki("d/d9/Sev_2013-12-01_16-57.jpg","Randhirreddy","CC BY-SA 3.0")), (r"^(MASALA MANILA|KADALAPAYIR MASALA)", wiki("3/39/Spicy_peanut1.jpg","Rocky231293","CC BY-SA 4.0")), (r"^SOAN PAPADI", wiki("d/d2/Soan_Papdi.jpg","Dokabakibokan","CC BY-SA 4.0")), (r"^URULAI CHIPS", wiki("6/69/Potato-Chips.jpg","Evan-Amos","Public domain")),
(r"^PORRII", wiki("7/73/Puffed_rice.jpg","Ferdous","CC BY-SA 4.0")), (r"^MACRONI", wiki("e/ea/Macaroni_closeup.jpg","Wikimedia Commons contributor","CC BY-SA 3.0")), (r"^WOOD CLIP", wiki("6/66/Wooden_clothes_pegs_on_a_table.jpg","Mike Peel","CC BY-SA 4.0")),
(r"^BULB 60W", wiki("3/3a/Gluehlampe_01_KMJ.jpg","KMJ","CC BY-SA 3.0")), (r"^NAIL CUTTER", wiki("b/b8/2023_Obcinacze_do_paznokci.jpg","Jacek Halicki","CC BY-SA 4.0")),
]
P = json.loads((ROOT/"data/products.json").read_text())
src, idx, mp, used = [], {}, {}, collections.Counter()
for p in P:
    if p["cat"] == "Tobacco & Pan": continue          # never decorate tobacco
    for rx, ph in R:
        if re.search(rx, p["name"]):
            used[rx] += 1
            if ph:
                if ph["u"] not in idx: idx[ph["u"]] = len(src); src.append(ph)
                mp[p["id"]] = idx[ph["u"]]
            break
js = "/* generated by scripts/build_photos.py — do not edit by hand */\n(()=>{const R=window.AR_ROOT||\"\";const s=" + json.dumps([x["u"] for x in src], ensure_ascii=False, separators=(",",":")) + \
     ".map(u=>({u:/^https?:/.test(u)?u:R+u}));window.PHOTO_LIB={src:s,map:" + json.dumps(mp, separators=(",",":")) + "};})();\n"
(ROOT/"assets/js/photos.js").write_text(js)
names = collections.defaultdict(list)
for p in P:
    if p["id"] in mp: names[mp[p["id"]]].append(p["name"])
rows = "\n".join(f'<tr><td><img src="{html.escape(x["u"])}" alt="" loading="lazy" referrerpolicy="no-referrer"></td><td>{html.escape(names[i][0].title())}{f" and {len(names[i])-1} more" if len(names[i])>1 else ""}</td><td><a href="{html.escape(x["c"])}">{html.escape(x["by"])}</a></td><td>{x["l"]}</td></tr>' for i, x in enumerate(src) if x["c"])
(ROOT/"photo-credits.html").write_text(f'''<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Photo credits — A.R. Abi Traders</title><link rel="icon" href="assets/img/icon-192.png">
<style>body{{font:16px/1.55 system-ui,sans-serif;max-width:820px;margin:0 auto;padding:28px 18px;color:#1B2A22;background:#FBF7EF}}h1{{color:#0E5A3C;line-height:1.2}}a{{color:#0E5A3C}}table{{width:100%;table-layout:fixed;overflow-wrap:anywhere;border-collapse:collapse;font-size:14.5px}}td,th{{padding:8px;border-bottom:1px solid #E9E2D4;text-align:left}}th:first-child{{width:68px}}td img{{width:52px;height:52px;object-fit:contain;background:#fff;border-radius:8px;display:block}}</style></head><body>
<p><a href="./">← Back to the shop</a></p><h1>Photo credits</h1><p>Many product photos on this shop come from free photo libraries. Our thanks to the people who took them. Photos are shown resized. Brand names and pack designs belong to their owners. Pack size and design may differ from the photo.</p>
<table><tr><th></th><th>Product</th><th>Photo by</th><th>Licence</th></tr>
{rows}
</table></body></html>
''')
print(len(mp), "products matched,", len(src), "photos"); print("unused rules:", [r for r, ph in R if ph and not used[r]])
