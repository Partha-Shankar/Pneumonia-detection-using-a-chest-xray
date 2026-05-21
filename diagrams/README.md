# Design Diagrams

This directory contains high-level design diagrams for the Pneumonia Detection System (DeepBreath AI).

## Files

### 1. `class_diagram.puml`
PlantUML class diagram showing:
- Backend classes and their relationships
- Frontend React components
- Method signatures and attributes
- Dependencies between components

**To render:**
- Use PlantUML extension in VS Code
- Or visit http://www.plantuml.com/plantuml/uml/
- Or use PlantUML CLI: `plantuml class_diagram.puml`

### 2. `sequence_diagram.puml`
PlantUML sequence diagram showing:
- Complete X-ray analysis flow
- Interactions between frontend, API, and backend components
- Data flow through the system

**To render:** Same as above

### 3. `er_diagram.puml`
PlantUML E-R diagram showing:
- Patient history data model
- Entity relationships
- Primary and foreign keys
- Data storage structure

**To render:** Same as above

### 4. `system_architecture.puml`
PlantUML system architecture diagram showing:
- High-level system architecture
- Layer separation (Frontend, API, Business Logic, Data)
- External service integrations
- Component dependencies

**To render:** Same as above

## Viewing the Diagrams

### Option 1: VS Code Extension
1. Install "PlantUML" extension in VS Code
2. Open any `.puml` file
3. Press `Alt+D` or right-click → "Preview PlantUML"

### Option 2: Online Viewer
1. Copy the contents of a `.puml` file
2. Visit http://www.plantuml.com/plantuml/uml/
3. Paste and view

### Option 3: Command Line
```bash
# Install PlantUML (requires Java)
# macOS: brew install plantuml
# Linux: apt-get install plantuml
# Windows: Download from http://plantuml.com/download

# Generate PNG
plantuml class_diagram.puml

# Generate SVG
plantuml -tsvg class_diagram.puml
```

## Main Documentation

See `HIGH_LEVEL_DESIGN.md` in the root directory for:
- Complete design documentation
- Mermaid diagrams (renders in GitHub/GitLab)
- API endpoint documentation
- Data structure specifications
- Technology stack details

## Diagram Types

1. **Class Diagrams**: Object-oriented structure
2. **Sequence Diagrams**: Temporal interaction flow
3. **E-R Diagrams**: Database/data model structure
4. **Architecture Diagrams**: System-level organization

## Notes

- All diagrams use PlantUML syntax
- Diagrams are also available in Mermaid format in `HIGH_LEVEL_DESIGN.md`
- Diagrams are kept in sync with the codebase
- Update diagrams when making architectural changes

