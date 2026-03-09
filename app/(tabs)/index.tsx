import { useEffect, useState } from 'react';
import {
  Button,
  FlatList,
  Image,
  Modal,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

import { File, Paths } from 'expo-file-system';
import datosIniciales from '../../data/datos.json';
import WebViewScreen from '../screens/WebViewScreen'; // Importar el componente WebViewScreen

const BASE_IMAGE_URL = 'https://app.dropi.co/dashboard/product-details/'; // URL base hasta la sexta barra diagonal

export default function HomeScreen() {

  const [productos, setProductos] = useState([]);

  const [modalAgregar, setModalAgregar] = useState(false);
  const [modalEditar, setModalEditar] = useState(false);
  const [modalBuscar, setModalBuscar] = useState(false);
  const [modalWebView, setModalWebView] = useState(false); // Estado para controlar la visibilidad del modal WebView
  const [webViewUrl, setWebViewUrl] = useState(''); // Estado para la URL a cargar en el WebView

  const [productoEditando, setProductoEditando] = useState(null);

  const [busqueda, setBusqueda] = useState('');

  const [nombre, setNombre] = useState('');
    const [url, setUrl] = useState('');
  const [urlNueva, setUrlNueva] = useState(''); // Nuevo estado para la URL transformada
  const [precio, setPrecio] = useState('');
  const [descripcion, setDescripcion] = useState('');

  useEffect(() => {
    async function iniciar() {
      await inicializarArchivo();
      await cargarProductos();
    }
    iniciar();
  }, []);

  async function inicializarArchivo() {
    const file = new File(Paths.document, 'datos.json');
    const info = await file.info();
    if (!info.exists) {
      await file.write(JSON.stringify(datosIniciales));
    }
  }

  async function leerProductos() {
    const file = new File(Paths.document, 'datos.json');
    const contenido = await file.text();
    return JSON.parse(contenido);
  }

  async function cargarProductos() {
    const data = await leerProductos();
    setProductos(data.productos);
  }

  async function guardarArchivo(json) {
    const file = new File(Paths.document, 'datos.json');
    await file.write(JSON.stringify(json));
  }

  function limpiarFormulario() {
    setNombre('');
    setUrl('');
    setPrecio('');
    setDescripcion('');
  }

  // 🔥 AGREGAR
  async function agregarProducto() {
    const data = await leerProductos();

        const partes = url.split('/');
    data.productos.push({
      id: Date.now(),
      nombre,
      url,
      urlNueva: `${BASE_IMAGE_URL}${partes[5] +'/'+ encodeURIComponent(nombre.trim().replace(/\s+/g, '-'))}`, // Generar la nueva URL al agregar
      precio: Number(precio),
      descripcion
    });

    await guardarArchivo(data);
    await cargarProductos();
    limpiarFormulario();
  }

  // 🔥 BORRAR
  async function borrarProducto(id) {
    const data = await leerProductos();
    data.productos = data.productos.filter(p => p.id !== id);
    await guardarArchivo(data);
    await cargarProductos();
  }

  // 🔥 ABRIR EDITAR
  function abrirEditar(producto) {
    setProductoEditando(producto);
    setNombre(producto.nombre);
    setUrl(producto.url);
    setUrlNueva(producto.urlNueva || `${BASE_IMAGE_URL}${encodeURIComponent(producto.nombre)}`); // Cargar la nueva URL al editar
    setPrecio(producto.precio.toString());
    setDescripcion(producto.descripcion);
    setModalEditar(true);
  }

  // 🔥 GUARDAR EDICIÓN
  async function guardarEdicion() {
    const data = await leerProductos();
    const partes = url.split('/');
    data.productos = data.productos.map(p =>
      p.id === productoEditando.id
        ? { ...p, nombre, url, urlNueva: `${BASE_IMAGE_URL}${partes[5] +'/'+ encodeURIComponent(nombre.trim().replace(/\s+/g, '-'))}`, precio: Number(precio), descripcion }
        : p
    );

    await guardarArchivo(data);
    await cargarProductos();
    setModalEditar(false);
    limpiarFormulario();
  }

  const productosFiltrados = productos.filter(p =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <View style={{ flex: 1, padding: 10, marginTop: 60 }}>

      {/* BOTONES PRINCIPALES */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 }}>
        <Button title="Agregar" onPress={() => setModalAgregar(true)} />
        <Button title="Buscar" onPress={() => setModalBuscar(true)} />
        <Button title="Abrir WebApp" onPress={() => { setWebViewUrl("https://app.dropi.co/auth/login"); setModalWebView(true); }} />
      </View>

      {/* 🔙 BOTÓN VER TODOS */}
      {busqueda !== '' && (
        <TouchableOpacity
          onPress={() => setBusqueda('')}
          style={{
            backgroundColor: '#444',
            padding: 8,
            borderRadius: 6,
            marginBottom: 10
          }}
        >
          <Text style={{ color: 'white', textAlign: 'center' }}>
            todos los productos
          </Text>
        </TouchableOpacity>
      )}

      {/* LISTA */}
      <FlatList
        data={productosFiltrados}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={{
            backgroundColor: '#f2f2f2',
            padding: 15,
            marginVertical: 8,
            borderRadius: 10
          }}>
                {/* <Text> AQUI ESTAMOS {item.urlNueva}</Text>   */}

            <Image
              source={{ uri: item.url }} // Usar la URL original para la imagen
              style={{ width: '100%', height: 300, borderRadius: 10 }}
              resizeMode="cover"
            />

            <Text style={{ fontSize: 18, fontWeight: 'bold' }}>{item.nombre}</Text>
            <Text>Precio: ${item.precio}</Text>
            <Text>{item.descripcion}</Text>

            <View style={{ flexDirection: 'row', marginTop: 10 }}>
              <TouchableOpacity
                onPress={() => { setWebViewUrl(item.urlNueva); setModalWebView(true); }}
                style={{ backgroundColor: 'blue', padding: 8, marginRight: 10, borderRadius: 5 }}
              >
                <Text style={{ color: 'white' }}>Ver Producto</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => abrirEditar(item)}
                style={{ backgroundColor: 'orange', padding: 8, marginRight: 10, borderRadius: 5 }}
              >
                <Text style={{ color: 'white' }}>Editar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => borrarProducto(item.id)}
                style={{ backgroundColor: 'red', padding: 8, borderRadius: 5 }}
              >
                <Text style={{ color: 'white' }}>Borrar</Text>
              </TouchableOpacity>

            </View>

          </View>
        )}
      />

      {/* MODAL AGREGAR */}
      <Modal visible={modalAgregar} animationType="slide">
        <View style={{ flex: 1, padding: 20 }}>
          <Text style={{ fontSize: 20, marginBottom: 20 }}>Agregar Producto</Text>

          <TextInput placeholder="Nombre" value={nombre} onChangeText={setNombre} style={{ borderWidth: 1, marginBottom: 10 }} />
          <TextInput placeholder="URL Imagen Original" value={url} onChangeText={setUrl} style={{ borderWidth: 1, marginBottom: 10 }} />

          <TextInput placeholder="Precio" value={precio} onChangeText={setPrecio} keyboardType="numeric" style={{ borderWidth: 1, marginBottom: 10 }} />
          <TextInput placeholder="Descripción" value={descripcion} onChangeText={setDescripcion} style={{ borderWidth: 1, marginBottom: 10 }} />

          <Button title="Guardar" onPress={async () => {
            await agregarProducto();
            setModalAgregar(false);
          }} />

          <Button title="Cancelar" onPress={() => setModalAgregar(false)} />
        </View>
      </Modal>

      {/* MODAL EDITAR */}
      <Modal visible={modalEditar} animationType="slide">
        <View style={{ flex: 1, padding: 20 }}>
          <Text style={{ fontSize: 20, marginBottom: 20 }}>Editar Producto</Text>

          <TextInput placeholder="Nombre" value={nombre} onChangeText={setNombre} style={{ borderWidth: 1, marginBottom: 10 }} />
          <TextInput placeholder="URL Imagen Original" value={url} onChangeText={setUrl} style={{ borderWidth: 1, marginBottom: 10 }} />

          <TextInput placeholder="Precio" value={precio} onChangeText={setPrecio} keyboardType="numeric" style={{ borderWidth: 1, marginBottom: 10 }} />
          <TextInput placeholder="Descripción" value={descripcion} onChangeText={setDescripcion} style={{ borderWidth: 1, marginBottom: 10 }} />

          <Button title="Guardar Cambios" onPress={guardarEdicion} />
          <Button title="Cancelar" onPress={() => setModalEditar(false)} />
        </View>
      </Modal>

      {/* MODAL WEBVIEW */}
      <Modal visible={modalWebView} animationType="slide">
        <View style={{ flex: 1 }}>
          <WebViewScreen url={webViewUrl} />
          <Button title="Cerrar WebApp" onPress={() => setModalWebView(false)} />
        </View>
      </Modal>

      {/* MODAL BUSCAR */}
      <Modal visible={modalBuscar} animationType="fade" transparent>
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.5)',
          justifyContent: 'center',
          padding: 20
        }}>
          <View style={{
            backgroundColor: 'white',
            padding: 20,
            borderRadius: 10
          }}>
            <Text style={{ fontSize: 18, marginBottom: 15 }}>Buscar Producto</Text>

            <TextInput
              placeholder="Escribe el nombre..."
              value={busqueda}
              onChangeText={setBusqueda}
              style={{ borderWidth: 1, marginBottom: 15 }}
            />

            <Button title="OK" onPress={() => setModalBuscar(false)} />
          </View>
        </View>
      </Modal>

    </View>
  );
}