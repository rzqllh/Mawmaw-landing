import { projectSchema, serviceSchema } from "../shared/content/admin.schema.ts";

const concepts = [
  ["modern-industrial-office","Modern Industrial Office","Komersial","","Konsep kantor dengan area manajer, rapat, penyimpanan dan area merokok.","Konsep desain kantor modern industrial yang memadukan bata ekspos, beton, lantai parket dan panel kayu. Pencahayaan alami dan tanaman melengkapi tata ruang dengan pertimbangan perawatan material.",["Ruang manajer","Ruang rapat","Penyimpanan","Area merokok"],"office","Ruang kantor bergaya industrial","Pyx Photography","a-conference-room-with-a-table-and-chairs-M3rcCL17_1w",true],
  ["modern-scandinavian-kitchen-set","Modern Scandinavian Kitchen Set","Hunian","","Konsep dapur dengan kitchen island, kabinet dan ruang penyimpanan.","Konsep kitchen set modern Scandinavian dengan kabinet, kitchen island, bar stool dan backsplash. Tekstur kayu dan material seperti granit serta HPL dipertimbangkan pada rancangan.",["Kitchen island","Kabinet","Backsplash"],"kitchen","Dapur dengan kabinet kayu dan kitchen island","Clay Banks","modern-kitchen-with-wood-cabinets-xuq5LucyvNM",true],
  ["natural-industrial-bedroom","Natural Industrial Bedroom","Hunian","","Konsep kamar tidur dengan nuansa alami dan penyimpanan sederhana.","Konsep kamar tidur industrial dengan aksen daun hijau, panel kayu, parket, ranjang, rak dan cermin. Pilihan material sederhana mempertimbangkan suasana ruang dan anggaran.",["Kamar tidur","Panel kayu","Penyimpanan"],"bedroom","Kamar tidur bernuansa kayu dan tanaman","Lisa Anna","a-bedroom-with-a-bed-and-a-plant-in-the-corner-oqEFUZcAfQQ",false],
  ["space-center","Space Center","Fasilitas publik","","Konsep ruang edukasi dan rekreasi bertema sains serta teknologi antariksa.","Rancangan fasilitas edukasi yang mencakup lobi, restoran, ruang tunggu, teater bintang dan pameran astronomi. Tata ruang mempertimbangkan model pameran, media proyektor serta kebutuhan pengunjung.",["Lobi","Restoran","Ruang tunggu","Teater bintang","Pameran astronomi"],"space","Ilustrasi pameran antariksa","Sebastian Schuster","space-shuttle-discovery-with-astronaut-and-satellite-display-6qiNp11k6NE",false],
  ["klinik-kelapa-dua","Klinik Kelapa Dua","Fasilitas publik","","Konsep ruang klinik untuk area layanan dan penerimaan pengunjung.","Rancangan interior dengan ruang pijat, ruang dokter, apotek dan lobi. Setiap ruang ditata menurut kegiatan pengguna dan kebutuhan furnitur.",["Ruang pijat","Ruang dokter","Apotek","Lobi"],"clinic","Ilustrasi ruang tunggu klinik","Adhitya Sibikumar","three-red-chairs-in-a-waiting-room-by-window-2d3cHa8RMSY",false],
  ["rumah-jagakarsa","Rumah Jagakarsa","Hunian","Jakarta Selatan","Konsep ruang keluarga, foyer dan dapur pada hunian.","Rancangan interior hunian di Jagakarsa yang mencakup ruang keluarga, foyer, dan dapur dengan perhatian pada penataan furnitur serta hubungan antarruang.",["Ruang keluarga","Foyer","Dapur"],"living","Ilustrasi ruang keluarga modern","Franco Debartolo","a-modern-living-room-with-a-brown-leather-sofa-Q07PAFaPkB0",true]
] as const;

export const referenceProjects = concepts.map(([slug,title,category,location,excerpt,description,scope,img,alt,photographer,photo,featured])=>{
  const src="/images/portfolio/"+img+".webp";
  const portrait=img==="clinic"||img==="space";
  return projectSchema.parse({slug,title,category,location,year:"",excerpt,description,scope:[...scope],coverSrc:src,coverAlt:alt,coverBlur:null,featured,status:"PUBLISHED",gallery:[{src,alt,width:portrait?1050:1400,height:portrait?1400:933,attribution:{source:"Unsplash",photographer,sourceUrl:"https://unsplash.com/photos/"+photo,illustrative:true},portfolioConcept:true}]});
});

export const referenceServices = [
  {slug:"desain-interior",title:"Desain Interior",description:"Konsep tata ruang hunian, kantor, dan fasilitas publik; penataan furnitur, pencahayaan, serta pemilihan material sesuai kebutuhan ruang.",icon:"house"},
  {slug:"visualisasi-3d",title:"Gambar Kerja & Visualisasi 3D",description:"Pengembangan gambar kerja 2D dan visualisasi 3D untuk memperjelas tata ruang, bentuk furnitur, warna, dan material sebelum pelaksanaan.",icon:"cube"},
  {slug:"konsep-furnitur",title:"Konsep Furnitur",description:"Rancangan kitchen set, kabinet, island, rak penyimpanan, panel dan furnitur sesuai fungsi ruang. Konsultasikan kebutuhan desain untuk menilai lingkup pekerjaan.",icon:"armchair"},
].map(service=>serviceSchema.parse({...service,imageSrc:null,imageAlt:null}));

export const designerProfile = {
  name:"Aisyah",
  role:"Interior Designer",
  education:"Desain Interior, Telkom University",
  educationPeriod:"2017–2021",
  experience:[
    {period:"Jul–Sep 2022",title:"Interior Designer · Rumakita",detail:"Gambar kerja 2D, desain 3D, dan pemantauan lapangan."},
    {period:"Des 2021–Feb 2022",title:"Interior Designer · Freelance",detail:"Pengembangan konsep dan rancangan interior."},
  ],
} as const;
