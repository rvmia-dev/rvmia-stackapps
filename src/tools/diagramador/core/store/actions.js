// A02: tipos de acción y creadores. Única forma de cambiar el estado del editor.

export const ACTIONS = Object.freeze({
  LOAD_DIAGRAM: 'diagram/load',
  RENAME_DIAGRAM: 'diagram/rename',
  // IE/A01: reemplazar el diagrama (importar) dejando un paso de historial para poder deshacer.
  REPLACE_DIAGRAM: 'diagram/replace',
  ADD_NODE: 'node/add',
  ADD_NODE_CONNECTED: 'node/addConnected',
  ADD_ELEMENTS: 'diagram/addElements',
  GROUP_NODES: 'node/group',
  UNGROUP_NODES: 'node/ungroup',
  MOVE_NODES: 'node/move',
  UPDATE_NODE_DATA: 'node/updateData',
  ADD_EDGE: 'edge/add',
  ADD_DRAWING: 'drawing/add',
  DELETE_DRAWING: 'drawing/delete',
  UPDATE_EDGE_DATA: 'edge/updateData',
  RECONNECT_EDGE: 'edge/reconnect',
  DELETE_SELECTION: 'selection/delete',
  SET_SELECTION: 'selection/set',
  SELECT_ALL: 'selection/all',
  CLEAR_SELECTION: 'selection/clear',
  CHECKPOINT: 'history/checkpoint',
  UNDO: 'history/undo',
  REDO: 'history/redo',
})

/** transient: cambia el diagrama sin crear un paso de historial (arrastre, escritura). */
const transientMeta = (transient) => (transient ? { transient: true } : undefined)

export const actions = {
  loadDiagram: (diagram) => ({ type: ACTIONS.LOAD_DIAGRAM, payload: { diagram } }),
  renameDiagram: (name) => ({ type: ACTIONS.RENAME_DIAGRAM, payload: { name } }),
  replaceDiagram: (diagram) => ({ type: ACTIONS.REPLACE_DIAGRAM, payload: { diagram } }),
  addNode: (node) => ({ type: ACTIONS.ADD_NODE, payload: { node } }),
  addNodeConnected: (node, edge) => ({ type: ACTIONS.ADD_NODE_CONNECTED, payload: { node, edge } }),
  addElements: (nodes, edges) => ({ type: ACTIONS.ADD_ELEMENTS, payload: { nodes, edges } }),
  groupNodes: (ids, groupId) => ({ type: ACTIONS.GROUP_NODES, payload: { ids, groupId } }),
  ungroupNodes: (ids) => ({ type: ACTIONS.UNGROUP_NODES, payload: { ids } }),
  moveNodes: (positions, transient = true) => ({ type: ACTIONS.MOVE_NODES, payload: { positions }, meta: transientMeta(transient) }),
  updateNodeData: (id, data, transient = false) => ({ type: ACTIONS.UPDATE_NODE_DATA, payload: { id, data }, meta: transientMeta(transient) }),
  addEdge: (edge) => ({ type: ACTIONS.ADD_EDGE, payload: { edge } }),
  addDrawing: (drawing) => ({ type: ACTIONS.ADD_DRAWING, payload: { drawing } }),
  deleteDrawing: (id) => ({ type: ACTIONS.DELETE_DRAWING, payload: { id } }),
  updateEdgeData: (id, data, transient = false) => ({ type: ACTIONS.UPDATE_EDGE_DATA, payload: { id, data }, meta: transientMeta(transient) }),
  reconnectEdge: (id, connection, transient = false) => ({ type: ACTIONS.RECONNECT_EDGE, payload: { id, connection }, meta: transientMeta(transient) }),
  deleteSelection: () => ({ type: ACTIONS.DELETE_SELECTION }),
  setSelection: (nodes = [], edges = []) => ({ type: ACTIONS.SET_SELECTION, payload: { nodes, edges } }),
  selectAll: () => ({ type: ACTIONS.SELECT_ALL }),
  clearSelection: () => ({ type: ACTIONS.CLEAR_SELECTION }),
  checkpoint: () => ({ type: ACTIONS.CHECKPOINT }),
  undo: () => ({ type: ACTIONS.UNDO }),
  redo: () => ({ type: ACTIONS.REDO }),
}
