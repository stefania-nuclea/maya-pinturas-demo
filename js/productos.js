/* =========================================================
   MAYA Pinturas · Datos del catálogo (16 productos en 3 familias)
   Subtítulos y beneficios: copiados de las etiquetas finales (24/11/2026).
   No se publican rendimiento ni años de duración: falta confirmarlos por producto.
   "usos": PROVISORIOS, deducidos de las etiquetas; falta que el cliente los confirme.
   Imágenes: assets/img/cat/{id}-frontal|izq|der.jpg (mockups de las etiquetas finales).
   ========================================================= */
window.MAYA_FAMILIAS = {
  'vinilicas':     { nombre: 'Vinílicas',              tag: 'Vinílica · base agua' },
  'secado-rapido': { nombre: 'Esmaltes secado rápido', tag: 'Esmalte · secado rápido' },
  'secado-normal': { nombre: 'Esmaltes secado normal', tag: 'Esmalte · secado normal' }
};

window.MAYA_USOS = ['Interior', 'Exterior', 'Impermeabilizar', 'Sellar', 'Metal', 'Madera'];

window.MAYA_PRODUCTOS = [
  /* ---------- Vinílicas (base agua) ---------- */
  { id: '01', nombre: 'MAYAVIN', familia: 'vinilicas', sub: 'Terpolímero · Interior y exterior',
    ben: ['Alto poder cubriente', 'Resistente al fregado', 'Seca entre 30 y 60 min'], usos: ['Interior', 'Exterior'] },
  { id: '02', nombre: 'SUPER MAYA 2000', familia: 'vinilicas', sub: 'Terpolímero · Acabado satín',
    ben: ['Alto poder cubriente', 'Resistente al fregado', 'Seca entre 30 y 60 min'], usos: ['Interior'] },
  { id: '03', nombre: 'PROFESIONAL', familia: 'vinilicas', sub: 'Vinil-acrílica · Resistente',
    ben: ['Alto poder cubriente', 'Resistente al fregado', 'Seca entre 30 y 60 min'], usos: ['Interior', 'Exterior'] },
  { id: '04', nombre: 'CONTRATO', familia: 'vinilicas', sub: 'Terpolímero · Resistente',
    ben: ['Alto poder cubriente', 'Resistente al fregado', 'Seca entre 30 y 60 min'], usos: ['Interior', 'Exterior'] },
  { id: '05', nombre: 'IMPERMAYA', familia: 'vinilicas', sub: 'Resina 100% acrílica · 3 y 5 años',
    ben: ['Refleja el sol, baja el calor', 'Flexible, evita grietas', 'Ideal para techos'], usos: ['Impermeabilizar', 'Exterior'] },
  { id: '06', nombre: 'RESIDENCIAL', familia: 'vinilicas', sub: 'Línea Residencial · Alto satín',
    ben: ['Alto poder cubriente', 'Para climas rigurosos', 'Resistente al fregado'], usos: ['Interior', 'Exterior'] },
  { id: '07', nombre: 'SELLADOR 9X1', familia: 'vinilicas', sub: 'Acetato de polivinilo · Rinde 9 a 1',
    ben: ['Excelente adherencia', 'Resiste la intemperie', 'Seca en 30 minutos'], usos: ['Sellar', 'Interior', 'Exterior'] },

  /* ---------- Esmaltes base aceite · secado rápido ---------- */
  { id: '08', nombre: 'ECONOMAYA', familia: 'secado-rapido', sub: 'Alquidálico · Gran brillo',
    ben: ['Gran rendimiento', 'Seca en 2 a 3 horas', 'Protege contra la corrosión'], usos: ['Metal', 'Madera'] },
  { id: '09', nombre: 'BARNIZ', familia: 'secado-rapido', sub: 'Barniz · Alto brillo',
    ben: ['Excelente secado y nivelación', 'Gran adherencia', 'Para madera, teja y metal'], usos: ['Madera', 'Metal'] },
  { id: '10', nombre: 'PRIMARIO', familia: 'secado-rapido', sub: 'Anticorrosivo · Secado rápido',
    ben: ['Película uniforme', 'Seca en 30 min', 'Protege contra el óxido'], usos: ['Metal'] },
  { id: '11', nombre: 'METÁLICOS', familia: 'secado-rapido', sub: 'Anticorrosivo · Acabado metálico',
    ben: ['Seca en 2 a 3 horas', 'Protege los metales', 'Resiste climas rigurosos'], usos: ['Metal'] },
  { id: '12', nombre: 'BRILLANTE', familia: 'secado-rapido', sub: 'Anticorrosivo · Brillante',
    ben: ['Seca en 2 a 3 horas', 'Gran brillo y colorido', 'Protege los metales'], usos: ['Metal'] },

  /* ---------- Esmaltes base aceite · secado normal ---------- */
  { id: '13', nombre: 'PRIMARIO', familia: 'secado-normal', sub: 'Anticorrosivo · Interior y exterior',
    ben: ['Gran rendimiento', 'Protege contra el óxido', 'Secado al tacto: 4 horas'], usos: ['Metal', 'Interior', 'Exterior'] },
  { id: '14', nombre: 'BRILLANTE', familia: 'secado-normal', sub: 'Alquidálico anticorrosivo · Brillante',
    ben: ['Gran brillo y colorido', 'Gran rendimiento', 'Protege contra la corrosión'], usos: ['Metal'] },
  { id: '15', nombre: 'METÁLICOS', familia: 'secado-normal', sub: 'Anticorrosivo · Acabado metálico',
    ben: ['Gran rendimiento', 'Protege los metales', 'Resiste climas rigurosos'], usos: ['Metal'] },
  { id: '16', nombre: 'BARNIZ', familia: 'secado-normal', sub: 'Barniz · Alto brillo',
    ben: ['Excelente nivelación', 'Buena resistencia', 'Para madera, teja y metal'], usos: ['Madera', 'Metal'] }
];
