package main

import (
	"fmt"
	"unsafe"

	"golang.org/x/sys/windows"
)

type point struct{ X, Y int32 }
type rectangle struct{ Left, Top, Right, Bottom int32 }

type windowPlacement struct {
	Size, Flags, Show uint32
	Min, Max          point
	Normal            rectangle
}

type monitorInfo struct {
	Size          uint32
	Monitor, Work rectangle
	Flags         uint32
}

type fullscreenWindow struct {
	handle    uintptr
	active    bool
	style     uintptr
	placement windowPlacement
}

func (w *fullscreenWindow) set(active bool) error {
	if active == w.active {
		return nil
	}
	user32 := windows.NewLazySystemDLL("user32.dll")
	const styleIndex = ^uintptr(15) // GWL_STYLE (-16)
	const overlappedWindow = 0x00CF0000
	const frameChanged = 0x0020
	setStyle := user32.NewProc("SetWindowLongPtrW")
	setPosition := user32.NewProc("SetWindowPos")
	restorePlacement := user32.NewProc("SetWindowPlacement")
	if active {
		w.placement.Size = uint32(unsafe.Sizeof(w.placement))
		got, _, _ := user32.NewProc("GetWindowPlacement").Call(w.handle, uintptr(unsafe.Pointer(&w.placement)))
		monitor, _, _ := user32.NewProc("MonitorFromWindow").Call(w.handle, 2)
		info := monitorInfo{Size: uint32(unsafe.Sizeof(monitorInfo{}))}
		available, _, _ := user32.NewProc("GetMonitorInfoW").Call(monitor, uintptr(unsafe.Pointer(&info)))
		if got == 0 || available == 0 {
			return fmt.Errorf("Impossible de déterminer l’écran de MOTIF.")
		}
		w.style, _, _ = user32.NewProc("GetWindowLongPtrW").Call(w.handle, styleIndex)
		user32.NewProc("ShowWindow").Call(w.handle, 9) // SW_RESTORE
		setStyle.Call(w.handle, styleIndex, w.style&^overlappedWindow&^0x01000000)
		r := info.Monitor
		ok, _, _ := setPosition.Call(w.handle, 0, uintptr(r.Left), uintptr(r.Top),
			uintptr(r.Right-r.Left), uintptr(r.Bottom-r.Top), frameChanged|0x0004)
		if ok == 0 {
			setStyle.Call(w.handle, styleIndex, w.style)
			restorePlacement.Call(w.handle, uintptr(unsafe.Pointer(&w.placement)))
			return fmt.Errorf("Impossible de passer MOTIF en plein écran.")
		}
	} else {
		setStyle.Call(w.handle, styleIndex, w.style)
		restorePlacement.Call(w.handle, uintptr(unsafe.Pointer(&w.placement)))
		setPosition.Call(w.handle, 0, 0, 0, 0, 0, frameChanged|0x0001|0x0002|0x0004)
	}
	w.active = active
	return nil
}
