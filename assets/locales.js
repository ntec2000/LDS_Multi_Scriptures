// Main controls. Less common messages use English until translated.
(function(){
 const keys='home search lang history bookmarks notes highlights share settings about hl note bm shr save close prev next scriptures apply theme font brightness light dark sepia lang1 lang2 lang2_show ui_lang ui_lang_desc listen fontsize ver_label library read records memorize app_title copy_link download_link'.split(' ');
 const labels=`spa|Inicio|Buscar|Idioma|Historial|Marcadores|Notas|Resaltados|Compartir app|Ajustes|Acerca de|Color|Nota|Marcar|Compartir|Guardar|Cerrar|Anterior|Siguiente|Escrituras|Aplicar|Tema|Fuente|Brillo|Claro|Oscuro|Sepia|Idioma principal|Idioma secundario|Mostrar el segundo idioma|Idioma de la app|Menús y botones. El idioma de las Escrituras se elige en Idioma.|Escuchar|Tamaño del texto|Versión|Biblioteca|Leer|Mis registros|Memorizar|Escrituras multilingües|Copiar enlace|Descargar app
por|Início|Pesquisar|Idioma|Histórico|Marcadores|Notas|Destaques|Compartilhar app|Configurações|Sobre|Cor|Nota|Marcar|Compartilhar|Salvar|Fechar|Anterior|Próximo|Escrituras|Aplicar|Tema|Fonte|Brilho|Claro|Escuro|Sépia|Idioma principal|Idioma secundário|Mostrar segundo idioma|Idioma do app|Menus e botões. Escolha o idioma das escrituras em Idioma.|Ouvir|Tamanho do texto|Versão|Biblioteca|Ler|Meus registros|Memorizar|Escrituras multilíngues|Copiar link|Baixar app
fra|Accueil|Rechercher|Langue|Historique|Signets|Notes|Surlignages|Partager l’appli|Réglages|À propos|Couleur|Note|Marquer|Partager|Enregistrer|Fermer|Retour|Suivant|Écritures|Appliquer|Thème|Police|Luminosité|Clair|Sombre|Sépia|Langue principale|Langue secondaire|Afficher la seconde langue|Langue de l’appli|Menus et boutons. Pour les Écritures, ouvrez Langue.|Écouter|Taille du texte|Version|Bibliothèque|Lire|Mes éléments|Mémoriser|Écritures multilingues|Copier le lien|Télécharger
deu|Start|Suche|Sprache|Verlauf|Lesezeichen|Notizen|Markierungen|App teilen|Einstellungen|Über die App|Farbe|Notiz|Merken|Teilen|Speichern|Schließen|Zurück|Weiter|Heilige Schriften|Anwenden|Design|Schriftart|Helligkeit|Hell|Dunkel|Sepia|Hauptsprache|Zweitsprache|Zweitsprache anzeigen|App-Sprache|Menüs und Schaltflächen. Die Sprache der Schriften unter Sprache wählen.|Anhören|Schriftgröße|Version|Bibliothek|Lesen|Meine Einträge|Auswendig lernen|Mehrsprachige Schriften|Link kopieren|App herunterladen
zhs|首页|搜索|语言|历史记录|书签|笔记|标记|分享应用|设置|关于|颜色|笔记|添加书签|分享|保存|关闭|上一页|下一页|经文|应用|主题|字体|亮度|浅色|深色|护眼|主要语言|辅助语言|显示辅助语言|显示语言|适用于菜单和按钮。请在语言中设置经文语言。|聆听|字号|版本|资料库|阅读|我的记录|背诵|多语言经文|复制链接|下载应用
zho|首頁|搜尋|語言|歷史記錄|書籤|筆記|標記|分享應用程式|設定|關於|顏色|筆記|新增書籤|分享|儲存|關閉|上一頁|下一頁|經文|套用|主題|字型|亮度|淺色|深色|護眼|主要語言|輔助語言|顯示輔助語言|顯示語言|適用於選單和按鈕。請在語言中設定經文語言。|聆聽|字級|版本|資料庫|閱讀|我的記錄|背誦|多語言經文|複製連結|下載應用程式`;
 const guides=["Guía de uso","Guia de uso","Guide pratique","Anleitung","使用指南","使用指南"];
 labels.split('\n').forEach((row,i)=>{
   const [code,...values]=row.split('|');
   const d=Object.assign({},UI_STRINGS.eng);
   keys.forEach((k,j)=>d[k]=values[j]);
   d.sections=[d.read,d.records,d.settings,d.memorize];
   d.guide_doc=guides[i];
   d.font_select=d.font; d.font_size_lbl=d.fontsize; d.theme_bg=d.theme;
   d.share_btn=d.shr; d.share_title=d.app_title;
   UI_STRINGS[code]=d;
 });
 applyUI();
})();
