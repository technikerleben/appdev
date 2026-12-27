// Die gemeinsame Palette. Jedes Bild in inseln/bilder/ darf nur diese Farben enthalten (geprüft in tests/inseln-bilder.test.js).
export const P = {
  umriss: '#2a1f1a', holzTief: '#3a2a20', holzD: '#553620', holz: '#7b5233', holzH: '#a5754a', holzL: '#d9b67a',
  putzD: '#c9b78f', putz: '#e9dcbd', putzH: '#f6f1e6',
  ziegelTief: '#5f2219', ziegelD: '#85301f', ziegel: '#b5492e', ziegelH: '#d0693f',
  reetD: '#7d6636', reet: '#a58a4e', reetH: '#c8ad69',
  glas: '#3d5565', licht: '#ffd36b', schieferD: '#4a555c', schiefer: '#66727a', blauD: '#546d76', blau: '#6f8a92', blauH: '#9cc4d2',
  felsTief: '#352c28', felsD: '#4c3f37', fels: '#6e5d4e', felsH: '#8c7863', felsL: '#a8957a',
  kreideD: '#aeb0a6', kreide: '#d9d5c6', kreideH: '#f3f0e4', lehmD: '#7f5335', lehm: '#b07a4c', lehmH: '#cd9963',
  grasT: '#375a29', grasD: '#446b2e', gras: '#4f7a36', grasH: '#6f9440', wiese: '#93b45a',
  tanneT: '#1f3d2a', tanneD: '#2c4f2d', tanne: '#3f6b3a', tanneH: '#5a8648',
  kornD: '#b3821f', korn: '#dcae3c', rot: '#c4532f', schaum: '#7cc4cc',
};
// Farbreihen für die feinen Bilder, von dunkel nach hell. Sie ergänzen die Palette um Zwischentöne.
export const FEIN = {
  fels: ['#352c28', '#41362f', '#4c3f37', '#5d4e42', '#6e5d4e', '#7d6a58', '#8c7863', '#a8957a'],
  gras: ['#2c4a22', '#375a29', '#446b2e', '#4f7a36', '#5f8739', '#6f9440', '#82a44e', '#93b45a'],
  tanne: ['#1f3d2a', '#2c4f2d', '#355d34', '#3f6b3a', '#4d7841', '#5a8648', '#6f9a55'],
  ziegel: ['#5f2219', '#85301f', '#9d3c26', '#b5492e', '#c35937', '#d0693f', '#e08a58'],
  putz: ['#b0a07c', '#c9b78f', '#d9cba6', '#e9dcbd', '#f6f1e6'],
  holz: ['#3a2a20', '#553620', '#684530', '#7b5233', '#90633e', '#a5754a', '#bf9660', '#d9b67a'],
  reet: ['#63512b', '#7d6636', '#917848', '#a58a4e', '#b79b5b', '#c8ad69', '#dcc588'],
  blau: ['#546d76', '#617c84', '#6f8a92', '#86a7b2', '#9cc4d2'],
  glas: ['#2a3b47', '#3d5565', '#546d76', '#6f8a92', '#9cc4d2'],
  schiefer: ['#3a434a', '#4a555c', '#66727a', '#8b979e'],
};
