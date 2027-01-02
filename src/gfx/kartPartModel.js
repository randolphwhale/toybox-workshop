import partModel from '../successor/models/pieces/kart_part.js';
import { template } from './modelTemplate.js';
// A kart part to find, for the game, the editor and a shop's pictures. part.props: { gives: 'wheels:slicks', colours } (colours: a maker's palette)
export function kartPartMesh(part) {
  const { gives = 'wheels:slicks', colours = null } = part?.props || {};
  return template('kart_part' + JSON.stringify([gives, colours]), () => { const m = partModel.build({ gives, colours }); m.userData = {}; return m; }).clone();
}
