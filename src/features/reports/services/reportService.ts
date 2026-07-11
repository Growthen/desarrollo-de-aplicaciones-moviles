import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { Platform, Alert } from "react-native";
import { getToken } from "@/features/auth/services/token";
import api from "@/features/auth/services/auth";

/**
 * Guarda el PDF en el directorio elegido por el usuario (Android SAF)
 * o comparte mediante el share sheet nativo (iOS / fallback).
 */
async function savePdf(
  downloadedUri: string,
  fileName: string,
  dialogTitle: string
): Promise<void> {
  if (Platform.OS === "android") {
    // Android: Storage Access Framework — el usuario elige la carpeta (e.g. Descargas)
    const permissions =
      await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

    if (!permissions.granted) {
      // Usuario canceló el selector de carpeta → fallback al share sheet
      const isSharingAvailable = await Sharing.isAvailableAsync();
      if (isSharingAvailable) {
        await Sharing.shareAsync(downloadedUri, {
          mimeType: "application/pdf",
          dialogTitle,
          UTI: "com.adobe.pdf",
        });
      }
      return;
    }

    // Leer el archivo temporal descargado como base64
    const base64Data = await FileSystem.readAsStringAsync(downloadedUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Crear el archivo en la carpeta seleccionada por el usuario
    const newFileUri =
      await FileSystem.StorageAccessFramework.createFileAsync(
        permissions.directoryUri,
        fileName,
        "application/pdf"
      );

    // Escribir el contenido
    await FileSystem.writeAsStringAsync(newFileUri, base64Data, {
      encoding: FileSystem.EncodingType.Base64,
    });

    Alert.alert(
      "✅ Reporte guardado",
      `El archivo "${fileName}" se guardó correctamente en la carpeta seleccionada.`
    );
  } else {
    // iOS: share sheet nativo (incluye "Guardar en Archivos")
    const isSharingAvailable = await Sharing.isAvailableAsync();
    if (isSharingAvailable) {
      await Sharing.shareAsync(downloadedUri, {
        mimeType: "application/pdf",
        dialogTitle,
        UTI: "com.adobe.pdf",
      });
    } else {
      throw new Error(
        "La opción de compartir no está disponible en este dispositivo."
      );
    }
  }
}

/**
 * Descarga y guarda el reporte PDF de incidencias de un estudiante.
 * Endpoint: GET /api/reports/students/{studentCode}/incidents
 * Permiso: isAuthenticated()
 */
export async function downloadStudentIncidentReport(
  studentCode: string
): Promise<void> {
  const token = await getToken();
  const url = `${api.defaults.baseURL}/api/reports/students/${studentCode}/incidents`;
  const fileName = `reporte_estudiante_${studentCode}.pdf`;
  const fileUri = `${FileSystem.documentDirectory}${fileName}`;

  const downloadRes = await FileSystem.downloadAsync(url, fileUri, {
    headers: {
      Authorization: `Bearer ${token ?? ""}`,
      Accept: "application/pdf",
    },
  });

  if (downloadRes.status !== 200) {
    throw new Error(
      `Error del servidor al generar el reporte (status ${downloadRes.status})`
    );
  }

  await savePdf(
    downloadRes.uri,
    fileName,
    "Reporte de Incidencias del Estudiante"
  );
}

/**
 * Descarga y guarda el reporte PDF de incidencias de una clase.
 * Endpoint: GET /api/reports/classes/{classId}/incidents
 * Permiso: Rol COORDINADOR o PROFESOR
 */
export async function downloadClassIncidentReport(
  classId: number,
  className?: string
): Promise<void> {
  const token = await getToken();
  const url = `${api.defaults.baseURL}/api/reports/classes/${classId}/incidents`;
  const label = className
    ? className.replace(/\s+/g, "_")
    : String(classId);
  const fileName = `reporte_clase_${label}.pdf`;
  const fileUri = `${FileSystem.documentDirectory}${fileName}`;

  const downloadRes = await FileSystem.downloadAsync(url, fileUri, {
    headers: {
      Authorization: `Bearer ${token ?? ""}`,
      Accept: "application/pdf",
    },
  });

  if (downloadRes.status !== 200) {
    throw new Error(
      `Error del servidor al generar el reporte (status ${downloadRes.status})`
    );
  }

  await savePdf(
    downloadRes.uri,
    fileName,
    "Reporte de Incidencias de la Clase"
  );
}
