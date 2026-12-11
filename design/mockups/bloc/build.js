const fs=require("fs"),p=require("path");
const src=__dirname, out="/home/user/online-academy/design/mockups/atelier";
const rd=f=>fs.readFileSync(p.join(src,f),"utf8");
const sprite=rd("sprite.html");
const navPub=[["Cours","index.html#cours"],["Parcours","index.html#parcours"],["Écoles","index.html#ecoles"],["FAQ","#"]];
const navStu=[["Tableau de bord","dashboard.html"],["Mes cours","course.html"],["Révisions","#"],["Classement","#"]];
const actPub='<a class="btn btn--ghost btn--sm" href="dashboard.html">Se connecter</a><a class="btn btn--primary btn--sm hide-sm" href="dashboard.html">Créer un compte</a>';
const actStu='<a class="btn btn--ghost btn--sm hide-sm" href="#"><svg class="i" aria-hidden="true"><use href="#i-help"/></svg>Aide</a><a class="avatar" href="#" aria-label="Profil de Camille Durand">CD</a>';
function page(file,title,body,nav,cur,act,desc){
  let h=rd("header.html").replace("NAVLINKS",nav.map(([t,u])=>`<a href="${u}"${t===cur?' aria-current="page"':''}>${t}</a>`).join("\n      ")).replace("ACTIONS",act);
  body=body.replace(/<\/span>\n(<span class="l)/g,"</span>$1");
  const html=`<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="styles.css">
<script>try{var t=localStorage.getItem("atelier-theme");if(t==="dark")document.documentElement.setAttribute("data-theme","dark")}catch(e){}</script>
<script src="app.js" defer></script>
</head>
<body>
${sprite}
${h}
${body}
${rd("footer.html")}
</body>
</html>
`;
  fs.writeFileSync(p.join(out,file),html);
}
page("index.html","Online Academy — apprendre l’informatique, avec soin",rd("index.body.html"),navPub,"Cours",actPub,"Cours, parcours et quiz d’informatique en français : Python, SQL, réseaux, JavaScript.");
page("course.html","Boucles et conditions — Python, les fondamentaux · Online Academy",rd("course.body.html").replace("LESSONS",rd("lessons.frag")),navStu,"Mes cours",actStu,"Leçon 4 du module 2 de Python — les fondamentaux.");
page("dashboard.html","Tableau de bord — Online Academy",rd("dashboard.body.html").replace("BADGES",rd("badges.frag")).replace("BARS",rd("bars.frag")),navStu,"Tableau de bord",actStu,"Votre progression, vos séries et vos prochaines échéances.");
